// Admin authentication, sessions and permissions. Everything runs on Cloudflare: passwords are hashed with
// PBKDF2-SHA256 (WebCrypto), sessions are random tokens whose SHA-256 is stored in D1.
import type { Env } from "./env";

export const PERMISSIONS = [
  { key: "leads.view", label: "See leads", group: "Leads", built: true },
  { key: "leads.edit", label: "Update lead status and notes", group: "Leads", built: true },
  { key: "leads.export", label: "Download leads as a spreadsheet", group: "Leads", built: true },
  { key: "contacts.edit", label: "Edit this site's contact details", group: "Website", built: false },
  { key: "content.edit", label: "Edit this site's text", group: "Website", built: false },
  { key: "media.manage", label: "Upload and replace this site's images", group: "Website", built: false },
  { key: "publish", label: "Publish this site", group: "Website", built: false },
] as const;
export type PermissionKey = (typeof PERMISSIONS)[number]["key"];
export const PERMISSION_KEYS = new Set<string>(PERMISSIONS.map((p) => p.key));
/** What a new site admin gets until the main admin changes it. */
export const DEFAULT_PERMISSIONS: PermissionKey[] = ["leads.view", "leads.edit", "leads.export", "contacts.edit", "content.edit", "media.manage", "publish"];

export interface Admin {
  id: string; username: string; displayName: string; email: string | null;
  role: "owner" | "site_admin"; siteId: string | null; permissions: string[];
  mustChangePassword: boolean; isActive: boolean;
}

const ITERATIONS = 100_000; // the most Workers allows for PBKDF2
const COOKIE = "__Host-cp_admin";
const IDLE_MS = 8 * 3600_000;
const ABSOLUTE_MS = 7 * 24 * 3600_000;

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (buf: Uint8Array) => b64(buf).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
}
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITERATIONS))}`;
}
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iter, salt, hash] = stored.split("$");
  if (scheme !== "pbkdf2") return false;
  const out = new Uint8Array(await pbkdf2(password, unb64(salt), Number(iter)));
  return timingSafeEqual(out, unb64(hash));
}

async function sha256(text: string): Promise<string> {
  return b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/** A readable temporary password with no look-alike characters, shown once to the main admin. */
export function tempPassword(): string {
  const A = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(r, (x) => A[x % A.length]).join("");
}

export function passwordProblem(pw: string, username: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.toLowerCase().includes(username.toLowerCase())) return "The password should not contain the username.";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Use letters and at least one number.";
  return null;
}

const nowIso = () => new Date().toISOString();

export function toAdmin(r: Record<string, unknown>): Admin {
  let perms: string[] = [];
  try { perms = JSON.parse(String(r.permissions ?? "[]")); } catch { /* keep empty */ }
  return {
    id: String(r.id), username: String(r.username), displayName: String(r.display_name), email: (r.email as string | null) ?? null,
    role: r.role as Admin["role"], siteId: (r.site_id as string | null) ?? null, permissions: perms,
    mustChangePassword: !!r.must_change_password, isActive: !!r.is_active,
  };
}

export function can(a: Admin, perm: PermissionKey): boolean {
  return a.role === "owner" || a.permissions.includes(perm);
}

export function sessionCookie(token: string | null, secure = true): string {
  const base = `${secure ? COOKIE : "cp_admin"}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
  return token ? `${base}; Max-Age=${ABSOLUTE_MS / 1000}` : `${base}; Max-Age=0`;
}

function readToken(req: Request): string | null {
  const c = req.headers.get("cookie") ?? "";
  const m = /(?:^|;\s*)(?:__Host-cp_admin|cp_admin)=([^;]+)/.exec(c);
  return m ? m[1] : null;
}

export async function createSession(env: Env, adminId: string, req: Request): Promise<string> {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const now = nowIso();
  await env.DB.prepare(
    "INSERT INTO admin_sessions (token_hash, admin_id, created_at, last_seen_at, expires_at, ip, user_agent) VALUES (?1,?2,?3,?3,?4,?5,?6)",
  ).bind(await sha256(token), adminId, now, new Date(Date.now() + ABSOLUTE_MS).toISOString(),
    req.headers.get("cf-connecting-ip") ?? null, (req.headers.get("user-agent") ?? "").slice(0, 200)).run();
  return token;
}

export async function currentAdmin(env: Env, req: Request): Promise<{ admin: Admin; tokenHash: string } | null> {
  const token = readToken(req);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare(
    `SELECT a.*, s.last_seen_at AS s_seen, s.expires_at AS s_exp FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = ?1 AND a.is_active = 1`,
  ).bind(tokenHash).first<Record<string, unknown>>();
  if (!row) return null;
  const now = Date.now();
  if (Date.parse(String(row.s_exp)) < now || Date.parse(String(row.s_seen)) + IDLE_MS < now) {
    await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?1").bind(tokenHash).run();
    return null;
  }
  // Refresh the idle clock at most once a minute.
  if (Date.parse(String(row.s_seen)) + 60_000 < now) {
    await env.DB.prepare("UPDATE admin_sessions SET last_seen_at = ?1 WHERE token_hash = ?2").bind(nowIso(), tokenHash).run();
  }
  return { admin: toAdmin(row), tokenHash };
}

export async function destroySession(env: Env, tokenHash: string): Promise<void> {
  await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?1").bind(tokenHash).run();
}
export async function destroyAllSessions(env: Env, adminId: string, exceptHash?: string): Promise<void> {
  if (exceptHash) await env.DB.prepare("DELETE FROM admin_sessions WHERE admin_id = ?1 AND token_hash != ?2").bind(adminId, exceptHash).run();
  else await env.DB.prepare("DELETE FROM admin_sessions WHERE admin_id = ?1").bind(adminId).run();
}

export async function audit(env: Env, actor: string, action: string, target: string | null, meta?: Record<string, unknown>): Promise<void> {
  await env.DB.prepare("INSERT INTO audit_log (actor, action, target, meta_json, at) VALUES (?1,?2,?3,?4,?5)")
    .bind(actor, action, target, meta ? JSON.stringify(meta) : null, nowIso()).run();
}
