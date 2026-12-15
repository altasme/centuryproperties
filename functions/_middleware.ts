// Host resolution (spec §3, §8.6, §13.3). Site identity is decided here from the Host header,
// then injected into prerendered HTML. The browser never chooses its site.
import type { Env, SiteRecord } from "./lib/env";
import { loadSites, resolveSite } from "./lib/sites";
import { can, currentAdmin } from "./lib/adminAuth";
import { isGalleryPath, parseGallery } from "../src/content/editable";

const PUBLIC_PATHS = ["/", "/projects", "/projects/azure-north", "/projects/cerulean-residences", "/about", "/contact", "/privacy", "/terms"];

function canonicalHost(site: SiteRecord, all: SiteRecord[]): string {
  if (site.seo_mode.startsWith("canonical_to:")) {
    const target = all.find((s) => s.id === site.seo_mode.slice("canonical_to:".length));
    if (target) return target.primary_host;
  }
  return site.primary_host;
}

function indexable(site: SiteRecord | null): boolean {
  return !!site && site.seo_mode === "index";
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const site = await resolveSite(request, env);

  if (url.pathname === "/robots.txt") {
    // canonical_to sites stay crawlable so search engines can read the canonical link.
    const crawlable = !!site && site.seo_mode !== "noindex";
    const body = !crawlable
      ? "User-agent: *\nDisallow: /\n"
      : `User-agent: *\nDisallow: /admin\nDisallow: /api/\n${indexable(site) ? `Sitemap: https://${site!.primary_host}/sitemap.xml\n` : ""}`;
    return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }

  if (url.pathname === "/sitemap.xml") {
    if (!indexable(site)) return new Response("Not found", { status: 404 });
    const urls = PUBLIC_PATHS.map((p) => `<url><loc>https://${site!.primary_host}${p}</loc></url>`).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
    });
  }

  const res = await next();
  if (url.pathname.startsWith("/admin")) {
    const h = new Headers(res.headers);
    h.set("X-Robots-Tag", "noindex, nofollow");
    h.set("X-Frame-Options", "DENY");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  }
  if (!(res.headers.get("content-type") ?? "").includes("text/html")) return res;

  const all = await loadSites(env);
  const siteId = site?.id ?? "preview";
  const canon = site ? `https://${canonicalHost(site, all)}${url.pathname === "/" ? "/" : url.pathname.replace(/\/$/, "")}` : null;
  const robots = !site || site.seo_mode === "noindex" ? "noindex, nofollow" : null;
  const runtime = JSON.stringify({ ga4: site?.ga4_stream_id ?? null, pixel: site?.meta_pixel_id ?? null, contact: site?.contact ?? null })
    .replace(/</g, "\\u003c");

  let edits = "";
  let previewing = false;
  if (site) {
    try {
      const live = await env.DB.prepare("SELECT path, value FROM site_content WHERE site_id = ?").bind(site.id).all<{ path: string; value: string }>();
      const merged: Record<string, string> = Object.fromEntries(live.results.map((r) => [r.path, r.value]));
      if (url.searchParams.get("cp-preview") === "1") {
        // Signed-in admins can look at their unpublished changes on the real page.
        const session = await currentAdmin(env, request);
        const a = session?.admin;
        if (a && can(a, "content.edit") && (a.role === "owner" || a.siteId === site.id)) {
          previewing = true;
          const drafts = await env.DB.prepare("SELECT path, value FROM site_content_draft WHERE site_id = ?").bind(site.id).all<{ path: string; value: string | null }>();
          for (const d of drafts.results) { if (d.value === null) delete merged[d.path]; else merged[d.path] = d.value; }
        }
      }
      const listed = Object.entries(merged).flatMap(([path, v]) => (isGalleryPath(path) ? parseGallery(v) ?? [] : [v]));
      const ids = [...new Set(listed.filter((v) => /^u-[a-z0-9]{12}$/.test(v)))];
      const media: Record<string, unknown> = {};
      if (ids.length) {
        const rows = await env.DB.prepare(`SELECT id, alt, width, height, widths, category FROM site_media WHERE site_id = ? AND id IN (${ids.map(() => "?").join(",")})`)
          .bind(site.id, ...ids).all<{ id: string; alt: string; width: number; height: number; widths: string; category: string | null }>();
        for (const r of rows.results) media[r.id] = { alt: r.alt, width: r.width, height: r.height, widths: JSON.parse(r.widths), category: r.category };
      }
      if (Object.keys(merged).length || previewing) edits = JSON.stringify({ e: merged, m: media, p: previewing ? 1 : 0 }).replace(/</g, "\\u003c");
    } catch { /* tables not there yet: original wording */ }
  }

  const out = new HTMLRewriter()
    .on('meta[name="cp-site"]', { element(e) { e.setAttribute("content", siteId); } })
    .on("link[data-cp-canonical]", { element(e) { if (canon) e.setAttribute("href", canon); else e.remove(); } })
    .on("meta[data-cp-ogimg]", { element(e) { const c = e.getAttribute("content") ?? ""; if (c.startsWith("/")) e.setAttribute("content", `${url.origin}${c}`); } })
    .on("meta[data-cp-ogurl]", { element(e) { if (canon) e.setAttribute("content", canon); else e.remove(); } })
    .on("head", {
      element(e) {
        if (robots) e.append(`<meta name="robots" content="${robots}">`, { html: true });
        e.append(`<script type="application/json" id="cp-runtime">${runtime}</script>`, { html: true });
        if (edits) e.append(`<script type="application/json" id="cp-content">${edits}</script>`, { html: true });
      },
    })
    .transform(res);
  if (!previewing) return out;
  const h = new Headers(out.headers);
  h.set("cache-control", "no-store");
  return new Response(out.body, { status: out.status, statusText: out.statusText, headers: h });
};
