import type { Env } from "../lib/env";
import { resolveSite } from "../lib/sites";
import { clean, normalizeMobile, validEmail, validName } from "../lib/validate";
import { loadCatalogue } from "../lib/catalogue";
import { sendLeadAlert } from "../lib/leadAlert";
import { projects as seedProjects } from "../../src/content/seed";

const TRIGGERS = new Set(["auto_5s", "cta_hero", "cta_nav", "cta_component", "cta_floorplan", "cta_visit", "home_band", "contact"]);
const MAX_BODY = 8 * 1024;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// Spec §8.5. Never log request bodies: only ref, site, project, trigger, status.
function log(status: number, meta: Record<string, string | null | undefined> = {}) {
  console.log(JSON.stringify({ route: "leads", status, ...meta }));
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const { request, env } = ctx;
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) { log(415); return json(415, { ok: false }); }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY) { log(413); return json(413, { ok: false }); }
  const raw = await request.text();
  if (raw.length > MAX_BODY) { log(413); return json(413, { ok: false }); }

  let b: Record<string, any>;
  try { b = JSON.parse(raw); } catch { log(400); return json(400, { ok: false, errors: { body: "invalid_json" } }); }
  if (!b || typeof b !== "object") { log(400); return json(400, { ok: false, errors: { body: "invalid_json" } }); }

  // 2. Site from Host only.
  const host = new URL(request.url).hostname.toLowerCase();
  const site = await resolveSite(request, env);
  const siteId = site?.id ?? "preview";

  // 3. Honeypot: pretend success, store nothing.
  if (typeof b.company === "string" && b.company.trim() !== "") {
    log(201, { site: siteId, honeypot: "1" });
    return json(201, { ok: true, ref: `CPL-${String(Math.floor(100000 + Math.random() * 800000)).padStart(6, "0")}` });
  }

  // 4. Turnstile.
  const token = typeof b.turnstileToken === "string" ? b.turnstileToken : "";
  if (siteId === "preview" && env.ALLOW_UNVERIFIED_PREVIEW === "1") {
    // Preview hosts (workers.dev, localhost) are not on the Turnstile widget, so the honeypot and rate limit are the only checks there.
  } else if (env.TURNSTILE_SECRET) {
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET);
    form.append("response", token);
    const ip = request.headers.get("cf-connecting-ip");
    if (ip) form.append("remoteip", ip);
    const vr = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const vj = (await vr.json().catch(() => ({}))) as { success?: boolean };
    if (!vj.success) { log(400, { site: siteId, reason: "turnstile" }); return json(400, { ok: false, errors: { turnstile: "failed" } }); }
  } else {
    log(503, { site: siteId, reason: "turnstile_unconfigured" });
    return json(503, { ok: false });
  }

  // 5. Validate and normalize.
  const errors: Record<string, string> = {};
  const firstName = clean(b.firstName, 60);
  if (!validName(firstName)) errors.firstName = "invalid";
  const mobileRaw = clean(b.mobile?.number, 40) ?? "";
  const mobile = normalizeMobile(b.mobile?.country, mobileRaw);
  if (!mobile) errors.mobile = "invalid";
  const emailIn = clean(b.email, 254)?.toLowerCase();
  if (emailIn && !validEmail(emailIn)) errors.email = "invalid";
  const trigger = typeof b.trigger === "string" && TRIGGERS.has(b.trigger) ? b.trigger : null;
  // The required pop-up (trigger auto_5s, kept for data continuity) cannot be completed without an email address.
  if (trigger === "auto_5s" && !emailIn) errors.email = "required";
  if (!trigger) errors.trigger = "invalid";
  const noticeVersion = clean(b.noticeVersion, 40);
  if (!noticeVersion) errors.noticeVersion = "missing";
  if (Object.keys(errors).length) { log(400, { site: siteId, reason: "validation" }); return json(400, { ok: false, errors }); }

  const cat = await loadCatalogue(env);
  const projectSlug = clean(b.projectSlug, 80);
  const project = projectSlug && cat.projects.has(projectSlug) ? projectSlug : null;
  const componentSlug = clean(b.componentSlug, 80);
  const component = project && componentSlug && cat.projects.get(project)!.has(componentSlug) ? componentSlug : null;

  const url = (v: unknown) => clean(v, 512) ?? null;
  const utm = (k: string) => clean(b.utm?.[k], 150) ?? null;
  const now = new Date().toISOString();
  const timeOnPage = Number.isFinite(b.timeOnPageMs) ? Math.max(0, Math.min(Math.round(b.timeOnPageMs), 86_400_000)) : null;

  // 6. Duplicate check (never reject a returning prospect).
  const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
  const dup = await env.DB.prepare(
    "SELECT ref FROM leads WHERE mobile_e164 = ?1 AND submitted_at >= ?2 ORDER BY id DESC LIMIT 1",
  ).bind(mobile, since).first<{ ref: string }>();

  // 7. Insert, then assign the CPL ref from the row id.
  const ins = await env.DB.prepare(
    `INSERT INTO leads (first_name, mobile_e164, mobile_raw, email, project_id, component_id, site_id, source_host,
      landing_page, submit_page, referrer_url, utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid,
      visitor_id, trigger, time_on_page_ms, notice_version, status, possible_duplicate_of, submitted_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, 'new', ?23, ?24, ?24)`,
  ).bind(
    firstName, mobile, mobileRaw, emailIn ?? null, project, component, siteId, host.slice(0, 255),
    url(b.landingPage), url(b.submitPage), url(b.referrer),
    utm("source"), utm("medium"), utm("campaign"), utm("content"), utm("term"),
    clean(b.gclid, 150) ?? null, clean(b.fbclid, 150) ?? null,
    clean(b.visitorId, 64) ?? null, trigger, timeOnPage, noticeVersion, dup?.ref ?? null, now,
  ).run();
  const id = Number(ins.meta.last_row_id);
  const ref = `CPL-${String(id).padStart(6, "0")}`;
  await env.DB.batch([
    env.DB.prepare("UPDATE leads SET ref = ?1 WHERE id = ?2").bind(ref, id),
    env.DB.prepare("INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, changed_at) VALUES (?1, NULL, 'new', 'system', ?2)").bind(id, now),
  ]);

  // Tell this website's own support team, without making the visitor wait for it.
  const proj = project ? seedProjects.find((p) => p.slug === project) : undefined;
  ctx.waitUntil(sendLeadAlert(env, site, {
    id, ref, firstName: firstName!, mobileE164: mobile!, email: emailIn ?? null,
    projectName: proj?.name ?? null, homeName: proj && component ? (proj.components.find((c) => c.slug === component)?.name ?? null) : null,
    trigger: trigger!, siteName: site?.site_name ?? host, host: site?.primary_host ?? host, submittedAt: now, repeatOf: dup?.ref ?? null,
  }));

  log(201, { ref, site: siteId, project, trigger });
  return json(201, { ok: true, ref });
};
