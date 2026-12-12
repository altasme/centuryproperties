// Cloudflare Workers entry. Reuses the Pages-style handlers in /functions so there is one code path:
// middleware (host resolution, robots, sitemap, HTML rewriting) wraps either /api/leads or the static site.
// The built site (dist/) is stored in Workers KV by scripts/upload-kv.mjs and served from here, which lets a
// deploy run with only an account API token. Native Workers static assets would replace serveAsset() later.
import { onRequest as middleware } from "../functions/_middleware";
import { onRequest as leads } from "../functions/api/leads";
import type { Env } from "../functions/lib/env";

interface WorkerEnv extends Env { SITE_ASSETS: KVNamespace }

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg",
  jpeg: "image/jpeg", ico: "image/x-icon", woff2: "font/woff2", woff: "font/woff", txt: "text/plain; charset=utf-8",
  xml: "application/xml",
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
  if (!body) {
    key = "404.html";
    body = await env.SITE_ASSETS.get(key, { type: "stream" });
    status = 404;
    if (!body) return new Response("Not found", { status: 404 });
  }
  const ext = key!.split(".").pop()!.toLowerCase();
  const headers = new Headers(SECURITY_HEADERS);
  headers.set("content-type", TYPES[ext] ?? "application/octet-stream");
  const hashed = key!.startsWith("assets/") || key!.startsWith("images/");
  headers.set("cache-control", hashed ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate");
  return new Response(request.method === "HEAD" ? null : body, { status, headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv, workerCtx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const base = { request, env, waitUntil: workerCtx.waitUntil.bind(workerCtx), passThroughOnException() {}, data: {}, functionPath: url.pathname, params: {} };
    const next = () => (url.pathname === "/api/leads" ? leads(base as never) : serveAsset(request, env));
    return middleware({ ...base, next } as never);
  },
};
