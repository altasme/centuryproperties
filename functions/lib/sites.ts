import type { Env, SiteRecord } from "./env";

let cache: { at: number; sites: SiteRecord[] } | null = null;
const TTL_MS = 60_000;

export function clearSitesCache(): void { cache = null; }

/** Loads site records from D1 (cached per isolate for one minute). Bindings are used only inside handlers. */
export async function loadSites(env: Env): Promise<SiteRecord[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.sites;
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, site_name, hosts, primary_host, seo_mode, ga4_stream_id, meta_pixel_id, contact_json FROM websites WHERE is_active = 1",
    ).all<Record<string, string | null>>();
    const sites = results.map((r) => ({
      id: String(r.id),
      site_name: String(r.site_name),
      hosts: safeJson<string[]>(r.hosts, []).map((h) => h.toLowerCase()),
      primary_host: String(r.primary_host).toLowerCase(),
      seo_mode: String(r.seo_mode ?? "index"),
      ga4_stream_id: r.ga4_stream_id ?? null,
      meta_pixel_id: r.meta_pixel_id ?? null,
      contact: safeJson<Record<string, unknown> | null>(r.contact_json, null),
    }));
    cache = { at: Date.now(), sites };
    return sites;
  } catch {
    return [];
  }
}

/** Site identity comes only from the Host header. Unknown hosts (pages.dev previews, localhost) are "preview". */
export async function resolveSite(request: Request, env: Env): Promise<SiteRecord | null> {
  const host = new URL(request.url).hostname.toLowerCase();
  const sites = await loadSites(env);
  return sites.find((s) => s.hosts.includes(host)) ?? null;
}

function safeJson<T>(v: string | null | undefined, fallback: T): T {
  if (!v) return fallback;
  try { return JSON.parse(v) as T; } catch { return fallback; }
}
