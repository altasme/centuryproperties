// /api/admin/*: the only authenticated API. Every route checks the session, the role and the site scope on the
// server; the admin screens only reflect what this file allows. Lead data never leaves through any other endpoint.
import type { Env } from "../lib/env";
import {
  PERMISSIONS, PERMISSION_KEYS, DEFAULT_PERMISSIONS, can, toAdmin, hashPassword, verifyPassword, tempPassword, passwordProblem,
  createSession, currentAdmin, destroySession, destroyAllSessions, sessionCookie, audit, type Admin, type PermissionKey,
} from "../lib/adminAuth";
import { loadCatalogue } from "../lib/catalogue";
import { EDITABLE_PAGES, defaultFor, editableField, pageOfPath, textProblem, cleanText } from "../../src/content/editable";

const LEAD_STATUSES = ["new", "contacted", "follow_up", "qualified", "converted", "not_interested", "archived"] as const;
const PAGE = 25;

class HttpError extends Error { constructor(public status: number, public code: string) { super(code); } }
const fail = (status: number, code: string) => new HttpError(status, code);

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", ...extra },
  });
}

async function body<T>(req: Request): Promise<T> {
  const text = await req.text();
  if (text.length > 64_000) throw fail(413, "too_large");
  try { return JSON.parse(text || "{}") as T; } catch { throw fail(400, "bad_json"); }
}

const str = (v: unknown, max: number): string => String(v ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, max);
const manilaDay = (d: string, end = false) => new Date(`${d}T${end ? "23:59:59.999" : "00:00:00"}+08:00`).toISOString();
const isDay = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);

/** Which site ids this admin may read. null means every site (the main admin). */
function scope(a: Admin): string[] | null { return a.role === "owner" ? null : a.siteId ? [a.siteId] : []; }

interface LeadFilter { sql: string; args: unknown[] }
function leadFilter(a: Admin, q: URLSearchParams): LeadFilter {
  const where: string[] = []; const args: unknown[] = [];
  const sc = scope(a);
  const site = q.get("site");
  if (sc) { where.push(`site_id IN (${sc.map(() => "?").join(",") || "NULL"})`); args.push(...sc); }
  else if (site) { where.push("site_id = ?"); args.push(site); }
  const status = q.get("status"); if (status && (LEAD_STATUSES as readonly string[]).includes(status)) { where.push("status = ?"); args.push(status); }
  const project = q.get("project");
  if (project === "none") where.push("project_id IS NULL"); else if (project) { where.push("project_id = ?"); args.push(project); }
  const trigger = q.get("trigger"); if (trigger) { where.push("trigger = ?"); args.push(trigger); }
  const from = q.get("from"); if (isDay(from)) { where.push("submitted_at >= ?"); args.push(manilaDay(from)); }
  const to = q.get("to"); if (isDay(to)) { where.push("submitted_at <= ?"); args.push(manilaDay(to, true)); }
  const text = (q.get("q") ?? "").trim().slice(0, 80);
  if (text) {
    const like = `%${text.replace(/[%_]/g, "")}%`;
    const parts = ["first_name LIKE ?", "email LIKE ?", "ref LIKE ?"]; args.push(like, like, like);
    const digits = text.replace(/\D/g, "");
    if (digits.length >= 4) { parts.push("mobile_e164 LIKE ?", "mobile_raw LIKE ?"); args.push(`%${digits.replace(/^(63|0)/, "")}%`, `%${digits}%`); }
    where.push(`(${parts.join(" OR ")})`);
  }
  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", args };
}

function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  // Spreadsheet formula injection guard; plain phone numbers (+63...) are safe and left as they are.
  if (/^[=+\-@\t\r]/.test(s) && !/^\+\d{6,15}$/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
const manila = (iso: string | null) => iso ? new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", hour12: false }) : "";

export async function onRequest(ctx: { request: Request; env: Env }): Promise<Response> {
  const { request: req, env } = ctx;
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/admin/, "").replace(/\/+$/, "") || "/";
  const secure = url.protocol === "https:";
  try {
    // Mutating calls must come from this very site (spec 9B.1: Origin check on top of SameSite).
    if (req.method !== "GET" && req.method !== "HEAD") {
      const origin = req.headers.get("origin");
      if (!origin || new URL(origin).host !== url.host || req.headers.get("x-requested-with") !== "cp-admin") throw fail(403, "bad_origin");
    }

    if (path === "/login" && req.method === "POST") return await login(req, env, secure);

    const session = await currentAdmin(env, req);
    if (!session) throw fail(401, "unauthenticated");
    const { admin, tokenHash } = session;

    if (path === "/logout" && req.method === "POST") {
      await destroySession(env, tokenHash);
      return json({ ok: true }, 200, { "set-cookie": sessionCookie(null, secure) });
    }
    if (path === "/me" && req.method === "GET") return json(await me(env, admin));
    if (path === "/password" && req.method === "POST") return await changePassword(req, env, admin, tokenHash);
    if (admin.mustChangePassword) throw fail(403, "password_change_required");

    // ---- Leads -------------------------------------------------------------------------------------------
    if (path === "/summary" && req.method === "GET") { need(admin, "leads.view"); return json(await summary(env, admin, url.searchParams.get("site"))); }
    if (path === "/leads" && req.method === "GET") { need(admin, "leads.view"); return json(await listLeads(env, admin, url.searchParams)); }
    if (path === "/leads.csv" && req.method === "GET") { need(admin, "leads.export"); return await exportLeads(env, admin, url.searchParams); }
    const lead = /^\/leads\/(\d+)$/.exec(path);
    if (lead && req.method === "GET") { need(admin, "leads.view"); return json(await getLead(env, admin, Number(lead[1]))); }
    if (lead && req.method === "PATCH") { need(admin, "leads.edit"); return json(await patchLead(req, env, admin, Number(lead[1]))); }

    // ---- Website text, one website at a time -------------------------------------------------------------
    if (path === "/content" && req.method === "GET") { need(admin, "content.edit"); return json(await getContent(env, admin, url.searchParams.get("site"))); }
    if (path === "/content" && req.method === "PUT") { need(admin, "content.edit"); return await saveContent(req, env, admin); }
    if (path === "/content/copy" && req.method === "POST") { need(admin, "content.edit"); if (admin.role !== "owner") throw fail(403, "forbidden"); return json(await copyContent(req, env, admin)); }

    // ---- Team and permissions (main admin only) ----------------------------------------------------------
    if (path.startsWith("/users") || path === "/audit") {
      if (admin.role !== "owner") throw fail(403, "forbidden");
      if (path === "/audit" && req.method === "GET") return json(await auditList(env, url.searchParams));
      if (path === "/users" && req.method === "GET") return json(await listUsers(env));
      if (path === "/users" && req.method === "POST") return json(await createUser(req, env, admin), 201);
      const u = /^\/users\/([\w-]+)$/.exec(path);
      if (u && req.method === "PATCH") return json(await patchUser(req, env, admin, u[1]));
      const r = /^\/users\/([\w-]+)\/reset-password$/.exec(path);
      if (r && req.method === "POST") return json(await resetPassword(env, admin, r[1]));
    }
    throw fail(404, "not_found");
  } catch (e) {
    if (e instanceof HttpError) return json({ ok: false, error: e.code }, e.status);
    console.error("admin api error", (e as Error).message); // never log bodies or personal data
    return json({ ok: false, error: "server" }, 500);
  }
}

function need(a: Admin, p: PermissionKey) { if (!can(a, p)) throw fail(403, "forbidden"); }

// ---- Sign in ------------------------------------------------------------------------------------------------
async function login(req: Request, env: Env, secure: boolean): Promise<Response> {
  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  const { username = "", password = "" } = await body<{ username?: string; password?: string }>(req);
  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?1 AND ok = 0 AND at > ?2").bind(ip, since).first<{ n: number }>();
  if ((recent?.n ?? 0) >= 10) throw fail(429, "too_many_attempts");

  const row = await env.DB.prepare("SELECT * FROM admins WHERE username = ?1").bind(str(username, 40)).first<Record<string, unknown>>();
  // Verify even when the user is unknown so timing does not reveal which usernames exist.
  const ok = await verifyPassword(String(password).slice(0, 200), row ? String(row.password_hash) : "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=");
  const locked = row?.locked_until && Date.parse(String(row.locked_until)) > Date.now();
  const good = !!row && !!row.is_active && !locked && ok;
  await env.DB.prepare("INSERT INTO login_attempts (ip, username, ok, at) VALUES (?1,?2,?3,?4)").bind(ip, str(username, 40), good ? 1 : 0, new Date().toISOString()).run();

  if (!good) {
    if (row && !locked && row.is_active) {
      const n = Number(row.failed_attempts) + 1;
      if (n >= 5) await env.DB.prepare("UPDATE admins SET failed_attempts = 0, locked_until = ?1 WHERE id = ?2").bind(new Date(Date.now() + 15 * 60_000).toISOString(), row.id).run();
      else await env.DB.prepare("UPDATE admins SET failed_attempts = ?1 WHERE id = ?2").bind(n, row.id).run();
    }
    throw fail(locked ? 429 : 401, locked ? "too_many_attempts" : "invalid_credentials");
  }
  const now = new Date().toISOString();
  await env.DB.prepare("UPDATE admins SET failed_attempts = 0, locked_until = NULL, last_login_at = ?1 WHERE id = ?2").bind(now, row!.id).run();
  const token = await createSession(env, String(row!.id), req);
  await audit(env, String(row!.username), "login", null);
  return json({ ok: true, admin: toAdmin(row!) }, 200, { "set-cookie": sessionCookie(token, secure) });
}

async function me(env: Env, admin: Admin) {
  const sc = scope(admin);
  const { results } = await env.DB.prepare("SELECT id, site_name, primary_host FROM websites WHERE is_active = 1 ORDER BY id").all<{ id: string; site_name: string; primary_host: string }>();
  const sites = results.filter((s) => !sc || sc.includes(s.id)).map((s) => ({ id: s.id, name: s.site_name, host: s.primary_host }));
  return { ok: true, admin, sites, permissions: PERMISSIONS, defaultPermissions: DEFAULT_PERMISSIONS, statuses: LEAD_STATUSES };
}

async function changePassword(req: Request, env: Env, admin: Admin, tokenHash: string) {
  const { current = "", next = "" } = await body<{ current?: string; next?: string }>(req);
  const row = await env.DB.prepare("SELECT password_hash FROM admins WHERE id = ?1").bind(admin.id).first<{ password_hash: string }>();
  if (!row || !(await verifyPassword(String(current), row.password_hash))) throw fail(400, "wrong_current_password");
  if (String(next) === String(current)) throw fail(400, "same_password");
  if (passwordProblem(String(next), admin.username)) throw fail(400, "weak_password");
  await env.DB.prepare("UPDATE admins SET password_hash = ?1, must_change_password = 0, updated_at = ?2 WHERE id = ?3")
    .bind(await hashPassword(String(next)), new Date().toISOString(), admin.id).run();
  await destroyAllSessions(env, admin.id, tokenHash);
  await audit(env, admin.username, "password_changed", admin.username);
  return json({ ok: true });
}

// ---- Leads --------------------------------------------------------------------------------------------------
async function listLeads(env: Env, admin: Admin, q: URLSearchParams) {
  const f = leadFilter(admin, q);
  const page = Math.max(1, parseInt(q.get("page") ?? "1", 10) || 1);
  const total = await env.DB.prepare(`SELECT COUNT(*) AS n FROM leads ${f.sql}`).bind(...f.args).first<{ n: number }>();
  const { results } = await env.DB.prepare(
    `SELECT id, ref, first_name, mobile_e164, mobile_raw, email, project_id, component_id, site_id, trigger, status, submitted_at, possible_duplicate_of
     FROM leads ${f.sql} ORDER BY submitted_at DESC, id DESC LIMIT ${PAGE} OFFSET ${(page - 1) * PAGE}`,
  ).bind(...f.args).all();
  return { ok: true, total: total?.n ?? 0, page, pageSize: PAGE, leads: results };
}

async function getLead(env: Env, admin: Admin, id: number) {
  const row = await env.DB.prepare("SELECT * FROM leads WHERE id = ?1").bind(id).first<Record<string, unknown>>();
  const sc = scope(admin);
  if (!row || (sc && !sc.includes(String(row.site_id)))) throw fail(404, "not_found"); // same answer for "not yours" and "missing"
  const { results } = await env.DB.prepare("SELECT from_status, to_status, changed_by, changed_at FROM lead_status_history WHERE lead_id = ?1 ORDER BY id DESC").bind(id).all();
  const dup = row.possible_duplicate_of ? await env.DB.prepare("SELECT id, ref, site_id FROM leads WHERE ref = ?1").bind(row.possible_duplicate_of).first<{ id: number; ref: string; site_id: string }>() : null;
  return { ok: true, lead: row, history: results, duplicate: dup && (!sc || sc.includes(dup.site_id)) ? { id: dup.id, ref: dup.ref } : null };
}

async function patchLead(req: Request, env: Env, admin: Admin, id: number) {
  const row = await env.DB.prepare("SELECT id, site_id, status FROM leads WHERE id = ?1").bind(id).first<{ id: number; site_id: string; status: string }>();
  const sc = scope(admin);
  if (!row || (sc && !sc.includes(row.site_id))) throw fail(404, "not_found");
  const b = await body<{ status?: string; adminNotes?: string; projectSlug?: string | null }>(req);
  const sets: string[] = []; const args: unknown[] = [];
  const now = new Date().toISOString();
  if (b.status !== undefined) {
    if (!(LEAD_STATUSES as readonly string[]).includes(b.status)) throw fail(400, "bad_status");
    sets.push("status = ?"); args.push(b.status);
    if (b.status === "archived") { sets.push("archived_at = ?"); args.push(now); }
  }
  if (b.adminNotes !== undefined) { sets.push("admin_notes = ?"); args.push(String(b.adminNotes).replace(/<[^>]*>/g, "").slice(0, 2000)); }
  if (b.projectSlug !== undefined) {
    if (b.projectSlug === null || b.projectSlug === "") { sets.push("project_id = NULL, component_id = NULL"); }
    else {
      const cat = await loadCatalogue(env);
      if (!cat.projects.has(b.projectSlug)) throw fail(400, "bad_project");
      sets.push("project_id = ?, component_id = NULL"); args.push(b.projectSlug);
    }
  }
  if (!sets.length) throw fail(400, "nothing_to_change");
  sets.push("updated_at = ?"); args.push(now);
  const stmts = [env.DB.prepare(`UPDATE leads SET ${sets.join(", ")} WHERE id = ?`).bind(...args, id)];
  if (b.status !== undefined && b.status !== row.status) {
    stmts.push(env.DB.prepare("INSERT INTO lead_status_history (lead_id, from_status, to_status, changed_by, changed_at) VALUES (?1,?2,?3,?4,?5)").bind(id, row.status, b.status, admin.username, now));
  }
  await env.DB.batch(stmts);
  return getLead(env, admin, id);
}

async function exportLeads(env: Env, admin: Admin, q: URLSearchParams): Promise<Response> {
  const f = leadFilter(admin, q);
  const { results } = await env.DB.prepare(`SELECT * FROM leads ${f.sql} ORDER BY submitted_at DESC, id DESC LIMIT 20000`).bind(...f.args).all<Record<string, unknown>>();
  const cols = ["ref", "submitted_at", "first_name", "mobile_e164", "mobile_raw", "email", "project_id", "component_id", "site_id", "source_host", "trigger", "status", "admin_notes",
    "possible_duplicate_of", "landing_page", "submit_page", "referrer_url", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "visitor_id", "time_on_page_ms", "notice_version"];
  const lines = [cols.join(",")];
  for (const r of results) lines.push(cols.map((c) => csvCell(c === "submitted_at" ? manila(r.submitted_at as string) : r[c])).join(","));
  await audit(env, admin.username, "lead_export", null, { rows: results.length, filter: Object.fromEntries([...q].filter(([k]) => k !== "page")) });
  const stamp = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  return new Response("﻿" + lines.join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="leads-${stamp}.csv"`, "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

async function summary(env: Env, admin: Admin, site: string | null) {
  const sc = scope(admin) ?? (site ? [site] : null);
  const w = sc ? `WHERE site_id IN (${sc.map(() => "?").join(",") || "NULL"})` : "";
  const a = sc ?? [];
  const todayStart = manilaDay(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }));
  const monthStart = manilaDay(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }).slice(0, 8) + "01");
  const one = async (sql: string, ...args: unknown[]) => (await env.DB.prepare(sql).bind(...args).first<{ n: number }>())?.n ?? 0;
  const and = w ? "AND" : "WHERE";
  const [total, today, month, fresh] = await Promise.all([
    one(`SELECT COUNT(*) AS n FROM leads ${w}`, ...a),
    one(`SELECT COUNT(*) AS n FROM leads ${w} ${and} submitted_at >= ?`, ...a, todayStart),
    one(`SELECT COUNT(*) AS n FROM leads ${w} ${and} submitted_at >= ?`, ...a, monthStart),
    one(`SELECT COUNT(*) AS n FROM leads ${w} ${and} status = 'new'`, ...a),
  ]);
  const group = async (col: string) => (await env.DB.prepare(`SELECT ${col} AS k, COUNT(*) AS n FROM leads ${w} GROUP BY ${col} ORDER BY n DESC`).bind(...a).all<{ k: string | null; n: number }>()).results;
  const [bySite, byProject, byTrigger] = await Promise.all([group("site_id"), group("project_id"), group("trigger")]);
  const { results: recent } = await env.DB.prepare(`SELECT id, ref, first_name, project_id, site_id, status, submitted_at FROM leads ${w} ORDER BY submitted_at DESC LIMIT 8`).bind(...a).all();
  return { ok: true, total, today, month, fresh, bySite, byProject, byTrigger, recent };
}

// ---- Team ---------------------------------------------------------------------------------------------------
async function listUsers(env: Env) {
  const { results } = await env.DB.prepare("SELECT * FROM admins ORDER BY role DESC, created_at").all<Record<string, unknown>>();
  return { ok: true, users: results.map((r) => ({ ...toAdmin(r), lastLoginAt: r.last_login_at ?? null, createdAt: r.created_at, locked: !!r.locked_until && Date.parse(String(r.locked_until)) > Date.now() })) };
}

async function validSite(env: Env, id: unknown): Promise<string> {
  const row = await env.DB.prepare("SELECT id FROM websites WHERE id = ?1 AND is_active = 1").bind(String(id)).first<{ id: string }>();
  if (!row) throw fail(400, "bad_site");
  return row.id;
}
function cleanPerms(v: unknown): string[] {
  if (!Array.isArray(v)) throw fail(400, "bad_permissions");
  return [...new Set(v.map(String))].filter((p) => PERMISSION_KEYS.has(p));
}
const emailOk = (e: string) => e === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function createUser(req: Request, env: Env, admin: Admin) {
  const b = await body<{ username?: string; displayName?: string; email?: string; siteId?: string; permissions?: unknown }>(req);
  const username = str(b.username, 32).toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) throw fail(400, "bad_username");
  const displayName = str(b.displayName, 60); if (!displayName) throw fail(400, "name_required");
  const email = str(b.email, 120).toLowerCase(); if (!emailOk(email)) throw fail(400, "bad_email");
  const siteId = await validSite(env, b.siteId);
  const perms = b.permissions === undefined ? [...DEFAULT_PERMISSIONS] : cleanPerms(b.permissions);
  if (await env.DB.prepare("SELECT 1 FROM admins WHERE username = ?1").bind(username).first()) throw fail(409, "username_taken");
  const temp = tempPassword();
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO admins (id, username, display_name, email, password_hash, must_change_password, role, site_id, permissions, created_by) VALUES (?1,?2,?3,?4,?5,1,'site_admin',?6,?7,?8)",
  ).bind(id, username, displayName, email || null, await hashPassword(temp), siteId, JSON.stringify(perms), admin.username).run();
  await audit(env, admin.username, "admin_created", username, { siteId, permissions: perms });
  return { ok: true, tempPassword: temp, user: toAdmin({ id, username, display_name: displayName, email: email || null, role: "site_admin", site_id: siteId, permissions: JSON.stringify(perms), must_change_password: 1, is_active: 1 }) };
}

async function patchUser(req: Request, env: Env, admin: Admin, id: string) {
  const row = await env.DB.prepare("SELECT * FROM admins WHERE id = ?1").bind(id).first<Record<string, unknown>>();
  if (!row) throw fail(404, "not_found");
  const target = toAdmin(row);
  const b = await body<{ displayName?: string; email?: string; siteId?: string; permissions?: unknown; isActive?: boolean }>(req);
  const sets: string[] = []; const args: unknown[] = []; const changes: Record<string, unknown> = {};
  if (b.displayName !== undefined) { const n = str(b.displayName, 60); if (!n) throw fail(400, "name_required"); sets.push("display_name = ?"); args.push(n); }
  if (b.email !== undefined) { const e = str(b.email, 120).toLowerCase(); if (!emailOk(e)) throw fail(400, "bad_email"); sets.push("email = ?"); args.push(e || null); }
  if (target.role === "site_admin") {
    if (b.siteId !== undefined) { const s = await validSite(env, b.siteId); sets.push("site_id = ?"); args.push(s); changes.siteId = s; }
    if (b.permissions !== undefined) { const p = cleanPerms(b.permissions); sets.push("permissions = ?"); args.push(JSON.stringify(p)); changes.permissions = p; }
  }
  if (b.isActive !== undefined) {
    if (target.id === admin.id && !b.isActive) throw fail(400, "cannot_deactivate_self");
    if (target.role === "owner" && !b.isActive) throw fail(400, "cannot_deactivate_owner");
    sets.push("is_active = ?"); args.push(b.isActive ? 1 : 0); changes.isActive = !!b.isActive;
  }
  if (!sets.length) throw fail(400, "nothing_to_change");
  sets.push("updated_at = ?"); args.push(new Date().toISOString());
  await env.DB.prepare(`UPDATE admins SET ${sets.join(", ")} WHERE id = ?`).bind(...args, id).run();
  if (b.isActive === false) await destroyAllSessions(env, id);
  await audit(env, admin.username, "admin_updated", target.username, changes);
  return listUsers(env);
}

async function resetPassword(env: Env, admin: Admin, id: string) {
  const row = await env.DB.prepare("SELECT username, role FROM admins WHERE id = ?1").bind(id).first<{ username: string; role: string }>();
  if (!row) throw fail(404, "not_found");
  const temp = tempPassword();
  await env.DB.prepare("UPDATE admins SET password_hash = ?1, must_change_password = 1, failed_attempts = 0, locked_until = NULL, updated_at = ?2 WHERE id = ?3")
    .bind(await hashPassword(temp), new Date().toISOString(), id).run();
  await destroyAllSessions(env, id);
  await audit(env, admin.username, "password_reset", row.username);
  return { ok: true, tempPassword: temp };
}

async function auditList(env: Env, q: URLSearchParams) {
  const page = Math.max(1, parseInt(q.get("page") ?? "1", 10) || 1);
  const { results } = await env.DB.prepare("SELECT id, actor, action, target, meta_json, at FROM audit_log ORDER BY id DESC LIMIT 50 OFFSET ?1").bind((page - 1) * 50).all();
  return { ok: true, page, entries: results };
}


// ---- Website text -------------------------------------------------------------------------------------------
async function siteFor(env: Env, admin: Admin, wanted: string | null): Promise<{ id: string; name: string; host: string }> {
  const { results } = await env.DB.prepare("SELECT id, site_name, primary_host FROM websites WHERE is_active = 1 ORDER BY id").all<{ id: string; site_name: string; primary_host: string }>();
  const sites = results.map((s) => ({ id: s.id, name: s.site_name, host: s.primary_host }));
  const id = admin.role === "owner" ? wanted ?? sites[0]?.id : admin.siteId;
  const site = sites.find((s) => s.id === id);
  if (!site) throw fail(404, "not_found");
  return site;
}

async function overridesFor(env: Env, siteId: string): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare("SELECT path, value FROM site_content WHERE site_id = ?1").bind(siteId).all<{ path: string; value: string }>();
  return Object.fromEntries(results.filter((r) => editableField(r.path)).map((r) => [r.path, r.value]));
}

async function getContent(env: Env, admin: Admin, wanted: string | null) {
  const site = await siteFor(env, admin, wanted);
  return { ok: true, site, overrides: await overridesFor(env, site.id) };
}

async function saveContent(req: Request, env: Env, admin: Admin): Promise<Response> {
  const input = await body<{ site?: string; changes?: Record<string, string | null> }>(req);
  const site = await siteFor(env, admin, input.site ?? null);
  const changes = input.changes && typeof input.changes === "object" ? Object.entries(input.changes) : [];
  if (!changes.length) return json({ ok: true, overrides: await overridesFor(env, site.id), saved: 0 });
  if (changes.length > 200) throw fail(413, "too_large");
  const problems: Record<string, string> = {};
  const stmts: D1PreparedStatement[] = [];
  const pages = new Set<string>();
  const now = new Date().toISOString();
  for (const [path, raw] of changes) {
    const meta = editableField(path);
    if (!meta) { problems[path] = "That text can't be changed here."; continue; }
    if (meta.ownerOnly && admin.role !== "owner") { problems[path] = "Only the main admin can change this."; continue; }
    if (raw === null) {
      stmts.push(env.DB.prepare("DELETE FROM site_content WHERE site_id = ?1 AND path = ?2").bind(site.id, path));
    } else {
      const value = cleanText(String(raw));
      const problem = textProblem(path, value);
      if (problem) { problems[path] = problem; continue; }
      if (value === defaultFor(path)) stmts.push(env.DB.prepare("DELETE FROM site_content WHERE site_id = ?1 AND path = ?2").bind(site.id, path));
      else stmts.push(env.DB.prepare("INSERT INTO site_content (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(site_id, path) DO UPDATE SET value = ?3, updated_by = ?4, updated_at = ?5").bind(site.id, path, value, admin.username, now));
    }
    const pg = pageOfPath(path); if (pg) pages.add(pg.title);
  }
  if (Object.keys(problems).length) return json({ ok: false, error: "invalid_text", problems }, 400);
  await env.DB.batch(stmts);
  await audit(env, admin.username, "content_edit", site.id, { siteName: site.name, pages: [...pages], count: stmts.length });
  return json({ ok: true, overrides: await overridesFor(env, site.id), saved: stmts.length });
}

/** Main admin: make one page on a website read exactly like the same page on another website. */
async function copyContent(req: Request, env: Env, admin: Admin) {
  const { from, to, page } = await body<{ from?: string; to?: string; page?: string }>(req);
  const src = await siteFor(env, admin, from ?? null);
  const dst = await siteFor(env, admin, to ?? null);
  const pg = EDITABLE_PAGES.find((p) => p.key === page);
  if (!pg || src.id === dst.id) throw fail(400, "bad_request");
  const have = await overridesFor(env, src.id);
  const now = new Date().toISOString();
  const stmts: D1PreparedStatement[] = [];
  for (const sec of pg.sections) for (const f of sec.fields) {
    if (defaultFor(f.path) === undefined) continue;
    if (f.path in have) stmts.push(env.DB.prepare("INSERT INTO site_content (site_id, path, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(site_id, path) DO UPDATE SET value = ?3, updated_by = ?4, updated_at = ?5").bind(dst.id, f.path, have[f.path], admin.username, now));
    else stmts.push(env.DB.prepare("DELETE FROM site_content WHERE site_id = ?1 AND path = ?2").bind(dst.id, f.path));
  }
  if (stmts.length) await env.DB.batch(stmts);
  await audit(env, admin.username, "content_copy", dst.id, { from: src.name, siteName: dst.name, pages: [pg.title] });
  return { ok: true, overrides: await overridesFor(env, dst.id) };
}
