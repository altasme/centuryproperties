import { parsePhoneNumberFromString } from "libphonenumber-js/min";

export const STATUS_LABEL: Record<string, string> = {
  new: "New", contacted: "Contacted", follow_up: "Follow up", qualified: "Interested",
  converted: "Closed", not_interested: "Not interested", archived: "Archived",
};
export const STATUS_TONE: Record<string, string> = {
  new: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  contacted: "bg-sky-50 text-sky-800 ring-sky-200",
  follow_up: "bg-amber-50 text-amber-800 ring-amber-200",
  qualified: "bg-violet-50 text-violet-800 ring-violet-200",
  converted: "bg-teal-50 text-teal-900 ring-teal-200",
  not_interested: "bg-stone-100 text-stone-700 ring-stone-200",
  archived: "bg-stone-100 text-stone-500 ring-stone-200",
};
export const HOW_LABEL: Record<string, string> = {
  auto_5s: "Welcome pop-up",
  cta_hero: "Button at the top of a project page",
  cta_nav: "Menu button",
  cta_component: "Home card button",
  cta_floorplan: "Floor plan request",
  cta_visit: "Visit section",
  home_band: "Form on the home page",
  contact: "Contact page form",
};
export const PROJECT_LABEL: Record<string, string> = { "azure-north": "Azure North", "cerulean-residences": "Cerulean Residences" };
export const COMPONENT_LABEL: Record<string, string> = {
  "resort-residences": "Resort Residences", monaco: "Monaco Tower", bali: "Bali Tower", barbados: "Barbados Tower", mykonos: "Mykonos Tower",
  townvillas: "Townvillas", "the-marina": "The Marina", "the-coral": "The Coral", "the-isla": "The Isla",
};
export const projectName = (slug: string | null) => (slug ? PROJECT_LABEL[slug] ?? slug : "Not sure yet");
export const homeName = (slug: string | null) => (slug ? COMPONENT_LABEL[slug] ?? slug : "");

const TZ = "Asia/Manila";
export const dateTime = (iso: string) => new Date(iso).toLocaleString("en-PH", { timeZone: TZ, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
export const dateTimeFull = (iso: string) => new Date(iso).toLocaleString("en-PH", { timeZone: TZ, year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
export function ago(iso: string): string {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} day${s >= 86400 * 2 ? "s" : ""} ago`;
  return new Date(iso).toLocaleDateString("en-PH", { timeZone: TZ, month: "short", day: "numeric", year: "numeric" });
}
export function phone(e164: string, raw?: string): string {
  const p = parsePhoneNumberFromString(e164);
  return p ? (p.country === "PH" ? p.formatNational() : p.formatInternational()) : raw || e164;
}
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
export function greeting(): string {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: TZ, hour: "numeric", hour12: false }));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
export const siteLabel = (id: string, sites: { id: string; name: string; host: string }[]) => {
  const s = sites.find((x) => x.id === id);
  if (s) return s.host;
  return id === "preview" ? "Test address" : id;
};
