// Per-website editing for the admin: text, photos, contact details and publishing (/api/admin/content, /media, /contacts).
// Everything here is scoped to one website. The main admin picks the website; a site admin is always held to their own.
import type { Env } from "../lib/env";
import { can, audit, type Admin } from "../lib/adminAuth";
import { fail, json, body, need } from "../lib/http";
import { clearSitesCache } from "../lib/sites";
import {
  EDITABLE_PAGES, GALLERY_MAX, GALLERY_TYPES, defaultFor, editableField, gallerySlug, imageGroupOfPath, isGalleryPath, isImagePath,
  pageOfPath, parseGallery, textProblem, cleanText,
} from "../../src/content/editable";
import { UPLOAD_WIDTHS } from "../../src/content/mediaUrl";
import builtInMedia from "../../src/content/media.generated.json";

const BUILT_IN = new Map((builtInMedia as { id: string; project: string; category: string }[]).map((m) => [m.id, m]));

interface SiteRow { id: string; name: string; host: string }

async function siteFor(env: Env, admin: Admin, wanted: string | null): Promise<SiteRow> {
  const { results } = await env.DB.prepare("SELECT id, site_name, primary_host FROM websites WHERE is_active = 1 ORDER BY id")
    .all<{ id: string; site_name: string; primary_host: string }>();
  const sites = results.map((s) => ({ id: s.id, name: s.site_name, host: s.primary_host }));
  const id = admin.role === "owner" ? wanted ?? sites[0]?.id : admin.siteId;
  const site = sites.find((s) => s.id === id);
  if (!site) throw fail(404, "not_found");
  return site;
}

const validPath = (p: string) => !!editableField(p) || isImagePath(p) || isGalleryPath(p);

async function liveFor(env: Env, siteId: string): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare("SELECT path, value FROM site_content WHERE site_id = ?1").bind(siteId).all<{ path: string; value: string }>();
  return Object.fromEntries(results.filter((r) => validPath(r.path)).map((r) => [r.path, r.value]));
}

async function draftFor(env: Env, siteId: string): Promise<Record<string, string | null>> {
  const { results } = await env.DB.prepare("SELECT path, value FROM site_content_draft WHERE site_id = ?1").bind(siteId).all<{ path: string; value: string | null }>();
  return Object.fromEntries(results.filter((r) => validPath(r.path)).map((r) => [r.path, r.value]));
}

export async function draftCounts(env: Env, admin: Admin): Promise<Record<string, number>> {
  if (!can(admin, "content.edit")) return {};
  const { results } = await env.DB.prepare("SELECT site_id, COUNT(*) AS n FROM site_content_draft GROUP BY site_id").all<{ site_id: string; n: number }>();
  const out: Record<string, number> = {};
  for (const r of results) if (admin.role === "owner" || r.site_id === admin.siteId) out[r.site_id] = r.n;
  return out;
}

const pageTitles = (paths: string[]): string[] => {
  const t = new Set<string>();
  for (const p of paths) { const pg = pageOfPath(p)?.title ?? imageGroupOfPath(p)?.title; if (pg) t.add(pg); }
  return [...t];
};

async function pending(env: Env, admin: Admin, wanted: string | null) {
  const site = await siteFor(env, admin, wanted);
  return { ok: true, site, live: await liveFor(env, site.id), draft: await draftFor(env, site.id) };
}

async function saveDraft(req: Request, env: Env, admin: Admin): Promise<Response> {
  const input = await body<{ site?: string; changes?: Record<string, string | null> }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  const changes = input.changes && typeof input.changes === "object" ? Object.entries(input.changes) : [];
  if (changes.length > 200) throw fail(413, "too_large");
  const live = await liveFor(env, site.id);
  const problems: Record<string, string> = {};
  const stmts: D1PreparedStatement[] = [];
  const touched: string[] = [];
  const now = new Date().toISOString();
  const del = (path: string) => env.DB.prepare("DELETE FROM site_content_draft WHERE site_id = ?1 AND path = ?2").bind(site.id, path);
  const put = (path: string, value: string | null) => env.DB.prepare(
    "INSERT INTO site_content_draft (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(site_id, path) DO UPDATE SET value = ?3, updated_by = ?4, updated_at = ?5",
  ).bind(site.id, path, value, admin.username, now);

  for (const [path, raw] of changes) {
    const gallery = isGalleryPath(path);
    const image = isImagePath(path) || gallery;
    const meta = editableField(path);
    if (!image && !meta) { problems[path] = "That can't be changed here."; continue; }
    if (image) { if (!can(admin, "media.manage")) { problems[path] = "You don't have access to change photos."; continue; } }
    else if (!can(admin, "content.edit")) { problems[path] = "You don't have access to change text."; continue; }
    if (meta?.ownerOnly && admin.role !== "owner") { problems[path] = "Only the main admin can change this."; continue; }

    const original = defaultFor(path);
    const liveValue = live[path];
    const effectiveLive = liveValue ?? original;
    let target: string | null;
    if (raw === null) target = null;
    else if (gallery) {
      const ids = parseGallery(String(raw));
      if (!ids) { problems[path] = "That gallery couldn't be saved. Please try again."; continue; }
      if (ids.length > GALLERY_MAX) { problems[path] = `A gallery can hold up to ${GALLERY_MAX} photos.`; continue; }
      const slug = gallerySlug(path);
      const mine = ids.filter((id) => /^u-[a-z0-9]{12}$/.test(id));
      const ownedRows = mine.length
        ? await env.DB.prepare(`SELECT id FROM site_media WHERE site_id = ? AND id IN (${mine.map(() => "?").join(",")})`).bind(site.id, ...mine).all<{ id: string }>()
        : { results: [] as { id: string }[] };
      const owned = new Set(ownedRows.results.map((r) => r.id));
      const bad = ids.find((id) => (id.startsWith("u-") ? !owned.has(id) : BUILT_IN.get(id)?.project !== slug || !(GALLERY_TYPES as readonly string[]).includes(BUILT_IN.get(id)!.category)));
      if (bad) { problems[path] = "One of those photos isn't available for this gallery. Please add it again."; continue; }
      target = JSON.stringify(ids);
    } else if (image) {
      const id = String(raw);
      const ok = await env.DB.prepare("SELECT 1 FROM site_media WHERE id = ?1 AND site_id = ?2").bind(id, site.id).first();
      if (!ok) { problems[path] = "That photo isn't available. Please upload it again."; continue; }
      target = id;
    } else {
      target = cleanText(String(raw));
      const problem = textProblem(path, target);
      if (problem) { problems[path] = problem; continue; }
    }
    touched.push(path);
    if (target === null) stmts.push(liveValue !== undefined ? put(path, null) : del(path));
    else if (target === effectiveLive) stmts.push(del(path));
    else if (target === original) stmts.push(put(path, null));
    else stmts.push(put(path, target));
  }
  if (Object.keys(problems).length) return json({ ok: false, error: "invalid_text", problems }, 400);
  if (stmts.length) {
    await env.DB.batch(stmts);
    await audit(env, admin.username, "content_edit", site.id, { siteName: site.name, pages: pageTitles(touched), count: stmts.length });
  }
  return json({ ...(await pending(env, admin, site.id)) });
}

async function discard(req: Request, env: Env, admin: Admin) {
  const input = await body<{ site?: string; paths?: string[] }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  if (Array.isArray(input.paths) && input.paths.length) {
    await env.DB.batch(input.paths.slice(0, 300).map((p) => env.DB.prepare("DELETE FROM site_content_draft WHERE site_id = ?1 AND path = ?2").bind(site.id, String(p))));
  } else {
    await env.DB.prepare("DELETE FROM site_content_draft WHERE site_id = ?1").bind(site.id).run();
  }
  return json({ ...(await pending(env, admin, site.id)) });
}

async function snapshotVersion(env: Env, site: SiteRow, admin: Admin, summary: string) {
  const live = await liveFor(env, site.id);
  await env.DB.prepare("INSERT INTO site_versions (site_id, snapshot_json, summary, published_by, published_at) VALUES (?1, ?2, ?3, ?4, ?5)")
    .bind(site.id, JSON.stringify(live), summary, admin.username, new Date().toISOString()).run();
  await env.DB.prepare("DELETE FROM site_versions WHERE site_id = ?1 AND id NOT IN (SELECT id FROM site_versions WHERE site_id = ?1 ORDER BY id DESC LIMIT 30)").bind(site.id).run();
}

async function publish(req: Request, env: Env, admin: Admin) {
  const input = await body<{ site?: string; paths?: string[] }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  const draft = await draftFor(env, site.id);
  // Save-and-publish names the changes it just saved, so other people's waiting drafts are left alone.
  const only = Array.isArray(input.paths) ? new Set(input.paths.map(String)) : null;
  const paths = Object.keys(draft).filter((p) => !only || only.has(p));
  if (!paths.length) throw fail(400, "nothing_to_publish");
  const now = new Date().toISOString();
  const stmts: D1PreparedStatement[] = [];
  for (const path of paths) {
    const v = draft[path];
    if (v === null) stmts.push(env.DB.prepare("DELETE FROM site_content WHERE site_id = ?1 AND path = ?2").bind(site.id, path));
    else stmts.push(env.DB.prepare("INSERT INTO site_content (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(site_id, path) DO UPDATE SET value = ?3, updated_by = ?4, updated_at = ?5").bind(site.id, path, v, admin.username, now));
  }
  for (const path of paths) stmts.push(env.DB.prepare("DELETE FROM site_content_draft WHERE site_id = ?1 AND path = ?2").bind(site.id, path));
  await env.DB.batch(stmts);
  const titles = pageTitles(paths);
  const summary = `${paths.length} change${paths.length === 1 ? "" : "s"}${titles.length ? ` on ${titles.join(", ")}` : ""}`;
  await snapshotVersion(env, site, admin, summary);
  await audit(env, admin.username, "content_publish", site.id, { siteName: site.name, pages: titles, count: paths.length });
  return json({ ...(await pending(env, admin, site.id)) });
}

async function versions(env: Env, admin: Admin, wanted: string | null) {
  const site = await siteFor(env, admin, wanted);
  const { results } = await env.DB.prepare("SELECT id, summary, published_by, published_at FROM site_versions WHERE site_id = ?1 ORDER BY id DESC LIMIT 30")
    .bind(site.id).all<{ id: number; summary: string; published_by: string; published_at: string }>();
  return { ok: true, site, versions: results.map((r) => ({ id: r.id, summary: r.summary, by: r.published_by, at: r.published_at })) };
}

async function restore(req: Request, env: Env, admin: Admin) {
  const input = await body<{ site?: string; versionId?: number | "original" }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  const drafts = await env.DB.prepare("SELECT COUNT(*) AS n FROM site_content_draft WHERE site_id = ?1").bind(site.id).first<{ n: number }>();
  if ((drafts?.n ?? 0) > 0) throw fail(409, "unpublished_changes");
  let snapshot: Record<string, string> = {};
  let label = "the original wording";
  if (input.versionId !== "original") {
    const row = await env.DB.prepare("SELECT snapshot_json, published_at FROM site_versions WHERE id = ?1 AND site_id = ?2").bind(Number(input.versionId), site.id).first<{ snapshot_json: string; published_at: string }>();
    if (!row) throw fail(404, "not_found");
    try { snapshot = JSON.parse(row.snapshot_json); } catch { throw fail(400, "bad_request"); }
    label = `the version from ${row.published_at.slice(0, 10)}`;
  }
  const now = new Date().toISOString();
  const stmts: D1PreparedStatement[] = [env.DB.prepare("DELETE FROM site_content WHERE site_id = ?1").bind(site.id)];
  for (const [path, value] of Object.entries(snapshot)) {
    if (!validPath(path) || typeof value !== "string") continue;
    stmts.push(env.DB.prepare("INSERT INTO site_content (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)").bind(site.id, path, value, admin.username, now));
  }
  await env.DB.batch(stmts);
  await snapshotVersion(env, site, admin, `Went back to ${label}`);
  await audit(env, admin.username, "content_restore", site.id, { siteName: site.name, label });
  return json({ ...(await pending(env, admin, site.id)) });
}

/** Main admin: copy one page from one website into another website's unpublished changes. */
async function copyPage(req: Request, env: Env, admin: Admin) {
  const { from, to, page } = await body<{ from?: string; to?: string; page?: string }>(req);
  const src = await siteFor(env, admin, from ?? null);
  const dst = await siteFor(env, admin, to ?? null);
  const pg = EDITABLE_PAGES.find((p) => p.key === page);
  if (!pg || src.id === dst.id) throw fail(400, "bad_request");
  const srcLive = await liveFor(env, src.id);
  const dstLive = await liveFor(env, dst.id);
  const now = new Date().toISOString();
  const stmts: D1PreparedStatement[] = [];
  for (const sec of pg.sections) for (const f of sec.fields) {
    if (defaultFor(f.path) === undefined) continue;
    const want = srcLive[f.path];
    const have = dstLive[f.path];
    const clear = env.DB.prepare("DELETE FROM site_content_draft WHERE site_id = ?1 AND path = ?2").bind(dst.id, f.path);
    if (want === have) { stmts.push(clear); continue; }
    stmts.push(env.DB.prepare("INSERT INTO site_content_draft (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(site_id, path) DO UPDATE SET value = ?3, updated_by = ?4, updated_at = ?5").bind(dst.id, f.path, want ?? null, admin.username, now));
  }
  if (stmts.length) await env.DB.batch(stmts);
  await audit(env, admin.username, "content_copy", dst.id, { from: src.name, siteName: dst.name, pages: [pg.title] });
  return json({ ...(await pending(env, admin, dst.id)) });
}

// ---- Photos ---------------------------------------------------------------------------------------------------------
const MAX_FILE = 4 * 1024 * 1024;

async function uploadPhoto(req: Request, env: Env, admin: Admin): Promise<Response> {
  const form = await req.formData().catch(() => null);
  if (!form) throw fail(400, "bad_request");
  const site = await siteFor(env, admin, String(form.get("site") ?? "") || null);
  const alt = cleanText(String(form.get("alt") ?? "")).slice(0, 200);
  if (!alt) throw fail(400, "alt_required");
  const categoryRaw = String(form.get("category") ?? "");
  const category = (GALLERY_TYPES as readonly string[]).includes(categoryRaw) ? categoryRaw : null;
  const width = Number(form.get("width")); const height = Number(form.get("height"));
  if (!(width >= 200 && width <= 8000 && height >= 100 && height <= 8000)) throw fail(400, "bad_image");
  const files: { w: number; data: ArrayBuffer }[] = [];
  let total = 0;
  for (const w of UPLOAD_WIDTHS) {
    const f = form.get(`w${w}`);
    if (!(f instanceof File)) continue;
    if (f.size > MAX_FILE) throw fail(413, "image_too_big");
    const data = await f.arrayBuffer();
    const head = new Uint8Array(data.slice(0, 12));
    const riff = String.fromCharCode(...head.slice(0, 4)) === "RIFF" && String.fromCharCode(...head.slice(8, 12)) === "WEBP";
    if (!riff) throw fail(400, "bad_image");
    total += data.byteLength;
    files.push({ w, data });
  }
  if (!files.length || total > 12 * 1024 * 1024) throw fail(400, "bad_image");
  const id = `u-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
  await Promise.all(files.map((f) => env.MEDIA.put(`${id}-${f.w}.webp`, f.data, { httpMetadata: { contentType: "image/webp" } })));
  const widths = files.map((f) => f.w);
  await env.DB.prepare("INSERT INTO site_media (id, site_id, alt, width, height, widths, bytes, uploaded_by, uploaded_at, category) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)")
    .bind(id, site.id, alt, Math.round(width), Math.round(height), JSON.stringify(widths), total, admin.username, new Date().toISOString(), category).run();
  await audit(env, admin.username, "media_upload", site.id, { siteName: site.name });
  return json({ ok: true, media: { id, alt, width: Math.round(width), height: Math.round(height), widths, category } }, 201);
}

async function listPhotos(env: Env, admin: Admin, wanted: string | null) {
  const site = await siteFor(env, admin, wanted);
  const { results } = await env.DB.prepare("SELECT id, alt, width, height, widths, uploaded_at, category FROM site_media WHERE site_id = ?1 ORDER BY uploaded_at DESC LIMIT 120")
    .bind(site.id).all<{ id: string; alt: string; width: number; height: number; widths: string; uploaded_at: string; category: string | null }>();
  return { ok: true, site, photos: results.map((r) => ({ id: r.id, alt: r.alt, width: r.width, height: r.height, widths: JSON.parse(r.widths) as number[], at: r.uploaded_at, category: r.category })) };
}

// ---- Contact details ------------------------------------------------------------------------------------------------
const KINDS = ["call", "viber", "whatsapp", "messenger", "email", "facebook"] as const;
const LABELS: Record<(typeof KINDS)[number], string> = { call: "Call", viber: "Viber", whatsapp: "WhatsApp", messenger: "Messenger", email: "Email", facebook: "Facebook page" };

function channelProblem(kind: (typeof KINDS)[number], raw: string): { value?: string; problem?: string } {
  const v = raw.trim();
  if (!v) return { problem: "Please fill this in, or remove it." };
  if (kind === "call" || kind === "viber" || kind === "whatsapp") {
    const digits = v.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15 || /[^\d+\s()-]/.test(v)) return { problem: "Please enter a phone number, for example +63 917 123 4567." };
    if (/^09\d{9}$/.test(digits) && !v.startsWith("+")) return { value: `+63 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` };
    return { value: v.startsWith("+") ? v : `+${v}` };
  }
  if (kind === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 120 ? { value: v.toLowerCase() } : { problem: "That email address doesn't look right." };
  if (kind === "messenger") {
    // Stored as the page name or number from the m.me link; the website builds the full link.
    const id = v.replace(/^https?:\/\//i, "").replace(/^(www\.)?(m\.me|messenger\.com\/t)\//i, "").replace(/[/?#].*$/, "");
    return /^[A-Za-z0-9._-]{3,80}$/.test(id) ? { value: id } : { problem: "Please paste your Messenger link, for example m.me/yourpage." };
  }
  const url = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  let host = "";
  try { host = new URL(url).hostname.toLowerCase(); } catch { return { problem: "That link doesn't look right." }; }
  if (!/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(host)) return { problem: "Please paste your Facebook page link." };
  return { value: url.slice(0, 300) };
}

async function getContacts(env: Env, admin: Admin, wanted: string | null) {
  const site = await siteFor(env, admin, wanted);
  const row = await env.DB.prepare("SELECT contact_json FROM websites WHERE id = ?1").bind(site.id).first<{ contact_json: string | null }>();
  let c: Record<string, unknown> = {};
  try { c = row?.contact_json ? JSON.parse(row.contact_json) : {}; } catch { c = {}; }
  return { ok: true, site, specialists: Array.isArray(c.specialists) ? c.specialists : [], address: typeof c.address === "string" ? c.address : "", hours: typeof c.hours === "string" ? c.hours : "" };
}

async function saveContacts(req: Request, env: Env, admin: Admin) {
  const input = await body<{ site?: string; specialists?: { name?: string; role?: string; channels?: { kind?: string; value?: string }[] }[]; address?: string; hours?: string }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  const problems: Record<string, string> = {};
  const list = Array.isArray(input.specialists) ? input.specialists.slice(0, 6) : [];
  if (!list.length) throw fail(400, "bad_request");
  const specialists = list.map((s, i) => {
    const name = cleanText(String(s.name ?? "")).slice(0, 80);
    if (!name) problems[`s${i}.name`] = "Please add a name.";
    const channels = (Array.isArray(s.channels) ? s.channels.slice(0, 8) : []).flatMap((ch, j) => {
      const kind = KINDS.find((k) => k === ch.kind);
      if (!kind) { problems[`s${i}.c${j}`] = "Please choose how people reach you."; return []; }
      const r = channelProblem(kind, String(ch.value ?? ""));
      if (r.problem) { problems[`s${i}.c${j}`] = r.problem; return []; }
      return [{ kind, label: LABELS[kind], value: r.value! }];
    });
    if (!channels.length && !problems[`s${i}.c0`]) problems[`s${i}.c0`] = "Add at least one way to reach them.";
    return { name, role: cleanText(String(s.role ?? "")).slice(0, 80), channels };
  });
  if (Object.keys(problems).length) return json({ ok: false, error: "invalid_contacts", problems }, 400);
  const row = await env.DB.prepare("SELECT contact_json FROM websites WHERE id = ?1").bind(site.id).first<{ contact_json: string | null }>();
  let current: Record<string, unknown> = {};
  try { current = row?.contact_json ? JSON.parse(row.contact_json) : {}; } catch { current = {}; }
  const next = { ...current, specialists, address: cleanText(String(input.address ?? "")).slice(0, 200), hours: cleanText(String(input.hours ?? "")).slice(0, 120) };
  await env.DB.prepare("UPDATE websites SET contact_json = ?1 WHERE id = ?2").bind(JSON.stringify(next), site.id).run();
  clearSitesCache();
  await audit(env, admin.username, "contacts_edit", site.id, { siteName: site.name });
  return json({ ...(await getContacts(env, admin, site.id)) });
}

/** Returns a response when the path belongs here, otherwise null so the main router carries on. */
export async function siteRoutes(path: string, req: Request, url: URL, env: Env, admin: Admin): Promise<Response | null> {
  const m = req.method;
  const site = url.searchParams.get("site");
  if (path === "/content" && m === "GET") { if (!can(admin, "content.edit") && !can(admin, "media.manage")) throw fail(403, "forbidden"); return json(await pending(env, admin, site)); }
  if (path === "/content" && m === "PUT") return await saveDraft(req, env, admin).then((r) => r);
  if (path === "/content/discard" && m === "POST") { need(admin, "content.edit"); return await discard(req, env, admin); }
  if (path === "/content/publish" && m === "POST") { need(admin, "publish"); return await publish(req, env, admin); }
  if (path === "/content/versions" && m === "GET") { need(admin, "content.edit"); return json(await versions(env, admin, site)); }
  if (path === "/content/restore" && m === "POST") { need(admin, "publish"); return await restore(req, env, admin); }
  if (path === "/content/copy" && m === "POST") { need(admin, "content.edit"); if (admin.role !== "owner") throw fail(403, "forbidden"); return await copyPage(req, env, admin); }
  if (path === "/media" && m === "POST") { need(admin, "media.manage"); return await uploadPhoto(req, env, admin); }
  if (path === "/media" && m === "GET") { need(admin, "media.manage"); return json(await listPhotos(env, admin, site)); }
  if (path === "/contacts" && m === "GET") { need(admin, "contacts.edit"); return json(await getContacts(env, admin, site)); }
  if (path === "/contacts" && m === "PUT") { need(admin, "contacts.edit"); return await saveContacts(req, env, admin); }
  return null;
}
