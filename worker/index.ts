// Cloudflare Workers entry. Reuses the Pages-style handlers in /functions so there is one code path:
// middleware (host resolution, robots, sitemap, HTML rewriting) wraps either /api/leads or the static site.
// The built site (dist/) is stored in Workers KV by scripts/upload-kv.mjs and served from here, which lets a
// deploy run with only an account API token. Native Workers static assets would replace serveAsset() later.
import { onRequest as middleware } from "../functions/_middleware";
import { onRequest as leads } from "../functions/api/leads";
import { onRequest as adminApi } from "../functions/api/admin";
import type { Env } from "../functions/lib/env";

interface WorkerEnv extends Env { SITE_ASSETS: KVNamespace }

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg",
  jpeg: "image/jpeg", ico: "image/x-icon", woff2: "font/woff2", woff: "font/woff", txt: "text/plain; charset=utf-8",
  xml: "application/xml", mp4: "video/mp4", webm: "video/webm",
};

// Mirror public/_redirects and public/_headers (those files only apply to Pages and native assets).
const REDIRECTS: Record<string, string> = {
  "/projects/resort-residences-azure-north": "/projects/azure-north#resort-residences",
  "/projects/azure-north-townvillas": "/projects/azure-north#townvillas",
};
const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data: https://res.cloudinary.com https://www.google-analytics.com https://www.facebook.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://connect.facebook.net; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.facebook.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
};

function candidateKeys(pathname: string): string[] {
  const p = decodeURIComponent(pathname).replace(/^\/+/, "").replace(/\/+$/, "");
  if (p === "") return ["index.html"];
  return [p, `${p}/index.html`, `${p}.html`];
}

async function serveAsset(request: Request, env: WorkerEnv): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith("/media/")) {
    // Photos uploaded from the admin. Their names never repeat, so browsers may keep them for a year.
    const name = pathname.slice("/media/".length);
    const obj = /^u-[a-z0-9]{12}-\d{3,4}\.webp$/.test(name) ? await env.MEDIA.get(name) : null;
    if (!obj) return new Response("Not found", { status: 404 });
    const h = new Headers(SECURITY_HEADERS);
    h.set("content-type", "image/webp");
    h.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(obj.body, { headers: h });
  }
  const redirect = REDIRECTS[pathname.replace(/\/+$/, "")];
  if (redirect) return new Response(null, { status: 301, headers: { location: redirect } });

  let key: string | null = null;
  let body: ReadableStream | null = null;
  for (const k of candidateKeys(pathname)) {
    if (k.includes("..")) break;
    const v = await env.SITE_ASSETS.get(k, { type: "stream" });
    if (v) { key = k; body = v; break; }
  }
  let status = 200;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!body && isAdmin) {
    // The admin screens are one client-side app: any /admin/... address opens it.
    key = "admin/index.html";
    body = await env.SITE_ASSETS.get(key, { type: "stream" });
  }
  if (!body) {
    key = "404.html";
    body = await env.SITE_ASSETS.get(key, { type: "stream" });
    status = 404;
    if (!body) return new Response("Not found", { status: 404 });
  }
  const ext = key!.split(".").pop()!.toLowerCase();
  const headers = new Headers(SECURITY_HEADERS);
  if (key!.startsWith("video/") && status === 200) {
    // Browsers (Safari above all) need byte ranges to play video, which KV streams do not provide.
    const buf = await new Response(body).arrayBuffer();
    const size = buf.byteLength;
    headers.set("content-type", TYPES[ext] ?? "application/octet-stream");
    headers.set("accept-ranges", "bytes");
    headers.set("cache-control", "public, max-age=86400");
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
    if (m && (m[1] || m[2])) {
      let start = m[1] ? parseInt(m[1], 10) : size - parseInt(m[2], 10);
      let end = m[1] && m[2] ? parseInt(m[2], 10) : size - 1;
      start = Math.max(0, start); end = Math.min(end, size - 1);
      if (start > end) { headers.set("content-range", `bytes */${size}`); return new Response(null, { status: 416, headers }); }
      headers.set("content-range", `bytes ${start}-${end}/${size}`);
      headers.set("content-length", String(end - start + 1));
      return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers });
    }
    headers.set("content-length", String(size));
    return new Response(request.method === "HEAD" ? null : buf, { status: 200, headers });
  }
  headers.set("content-type", TYPES[ext] ?? "application/octet-stream");
  const hashed = key!.startsWith("assets/") || key!.startsWith("images/") || key!.startsWith("admin-assets/");
  headers.set("cache-control", hashed ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate");
  if (isAdmin) {
    headers.set("x-robots-tag", "noindex"); headers.set("x-frame-options", "DENY"); headers.set("cache-control", "no-store");
    // The admin shows a preview of a photo the person has just chosen, which the browser holds as a blob: address.
    headers.set("content-security-policy", SECURITY_HEADERS["Content-Security-Policy"].replace("img-src 'self' data:", "img-src 'self' data: blob:"));
  }
  return new Response(request.method === "HEAD" ? null : body, { status, headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv, workerCtx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // The www address is only a doorway: send it to the main address so there is one address per website.
    if (url.hostname.startsWith("www.") && (request.method === "GET" || request.method === "HEAD")) {
      url.hostname = url.hostname.slice(4);
      return new Response(null, { status: 301, headers: { location: url.toString() } });
    }
    const base = { request, env, waitUntil: workerCtx.waitUntil.bind(workerCtx), passThroughOnException() {}, data: {}, functionPath: url.pathname, params: {} };
    const next = () => (url.pathname === "/api/leads" ? leads(base as never) : url.pathname.startsWith("/api/admin") ? adminApi(base as never) : serveAsset(request, env));
    return middleware({ ...base, next } as never);
  },
};
