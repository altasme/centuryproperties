// GA4 + Meta Pixel + dataLayer wrapper (spec §11). Never send PII: no names, numbers,
// emails, lead refs, or form contents. Inert until IDs are configured (★C8).
import { siteId } from "./site";

type Params = Record<string, string | number | undefined>;
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void } }

const ALLOWED = new Set(["trigger", "project", "component", "visible_ms", "reason", "category", "site_id", "channel", "mode"]);

export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined") return;
  const clean: Params = { site_id: siteId() };
  for (const [k, v] of Object.entries(params)) if (ALLOWED.has(k) && v !== undefined) clean[k] = v;
  (window.dataLayer ||= []).push({ event, ...clean });
  if (localStorage.getItem("century_analytics_declined") === "1") return;
  window.gtag?.("event", event, clean);
  if (event === "generate_lead") window.fbq?.("track", "Lead");
}
