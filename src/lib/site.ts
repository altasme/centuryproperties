// The ONLY client-side source of site identity (spec §5). The edge middleware rewrites
// <meta name="cp-site"> per Host; the browser never decides which site it is.
export function siteId(): string {
  if (typeof document === "undefined") return "sales_division";
  return document.querySelector('meta[name="cp-site"]')?.getAttribute("content") || "preview";
}

import type { Specialist } from "../content/types";

export interface RuntimeConfig {
  ga4: string | null;
  pixel: string | null;
  contact: { phone?: string; email?: string; address?: string; hours?: string; socials?: { label: string; url: string }[]; specialists?: Specialist[] } | null;
}

/** Per-host values injected by the edge middleware as <script id="cp-runtime">. Null before ★C7 / ★C8. */
export function runtimeConfig(): RuntimeConfig {
  const empty: RuntimeConfig = { ga4: null, pixel: null, contact: null };
  if (typeof document === "undefined") return empty;
  try {
    return { ...empty, ...JSON.parse(document.getElementById("cp-runtime")?.textContent || "{}") };
  } catch {
    return empty;
  }
}
