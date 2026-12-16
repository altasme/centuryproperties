// The words an admin may change, page by page. Shared by the public site (to apply saved changes),
// the admin screens (to show them) and the server (to check what is saved). Pure data and small helpers.
import { content as seedContent, projects as seedProjects } from "./seed";
import { bannedHits } from "./validate";

export type FieldKind = "line" | "text";
export interface EditableField { path: string; label: string; kind: FieldKind; hint?: string; tokens?: string[] }
export interface EditableSection { title: string; ownerOnly?: boolean; fields: EditableField[] }
export interface EditablePage { key: string; title: string; blurb: string; href: string; sections: EditableSection[] }

type Json = Record<string, unknown> | unknown[];

/** Read a value at a dotted path such as "home.band.heading" or "steps.0.title". */
export function getAt(root: unknown, dotted: string): unknown {
  let cur: unknown = root;
  for (const k of dotted.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}

function setAt(root: unknown, dotted: string, value: string): void {
  const keys = dotted.split(".");
  let cur = root as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    const next = cur?.[keys[i]];
    if (next === null || typeof next !== "object") return;
    cur = next as Record<string, unknown>;
  }
  const last = keys[keys.length - 1];
  if (cur && typeof cur[last] === "string") cur[last] = value;
}

// ---- Gallery --------------------------------------------------------------------------------------------------------
/** The order of a development's gallery is saved as one value: a list of photo ids written as text. */
export const GALLERY_KEY = "galleryMediaIds";
export const GALLERY_MAX = 60;
export const GALLERY_TYPES = ["aerial", "exterior_render", "interior_render", "actual_photo", "amenity", "masterplan"] as const;
export const galleryPath = (slug: string) => `p.${slug}.${GALLERY_KEY}`;
export const isGalleryPath = (path: string): boolean => {
  const [kind, slug, ...rest] = path.split(".");
  return kind === "p" && rest.join(".") === GALLERY_KEY && seedProjects.some((x) => x.slug === slug);
};
export const gallerySlug = (path: string): string => path.split(".")[1];
/** The photo ids in a saved gallery value, or null when the value is not a clean list. */
export function parseGallery(value: string): string[] | null {
  try {
    const v: unknown = JSON.parse(value);
    if (!Array.isArray(v) || v.length > GALLERY_MAX || !v.every((x) => typeof x === "string" && /^[a-z0-9-]{2,60}$/.test(x))) return null;
    return v.every((x, i) => v.indexOf(x) === i) ? (v as string[]) : null;
  } catch { return null; }
}

/** Where a saved path points: "c.home.heading" is site text, "p.azure-north.tagline" is a development. */
export function defaultFor(path: string): string | undefined {
  const [kind, ...rest] = path.split(".");
  let v: unknown;
  if (kind === "c") v = getAt(seedContent, rest.join("."));
  else if (kind === "p") {
    const slug = rest[0]; const p = seedProjects.find((x) => x.slug === slug);
    if (p && rest.slice(1).join(".") === GALLERY_KEY) return JSON.stringify(p.galleryMediaIds);
    v = p ? getAt(p, rest.slice(1).join(".")) : undefined;
  }
  return typeof v === "string" ? v : undefined;
}

/** Apply saved changes onto the built-in content, in place. Only ever replaces text that already exists. */
export function applyOverrides(map: Record<string, string>): void {
  for (const [path, value] of Object.entries(map)) {
    if (typeof value !== "string") continue;
    if (isGalleryPath(path)) {
      const ids = parseGallery(value);
      const p = seedProjects.find((x) => x.slug === path.split(".")[1]);
      if (ids && p) p.galleryMediaIds = ids;
      continue;
    }
    const [kind, ...rest] = path.split(".");
    if (kind === "c") setAt(seedContent as unknown as Json, rest.join("."), value);
    else if (kind === "p") { const p = seedProjects.find((x) => x.slug === rest[0]); if (p) setAt(p as unknown as Json, rest.slice(1).join("."), value); }
  }
}

const tokensIn = (s: string | undefined): string[] => [...new Set(s?.match(/\{[A-Za-z]+\}/g) ?? [])];
const kindFor = (s: string): FieldKind => (s.length > 90 ? "text" : "line");
const c = (path: string, label: string, kind: FieldKind = "line", extra: Partial<EditableField> = {}): EditableField => {
  const tokens = tokensIn(typeof getAt(seedContent, path) === "string" ? (getAt(seedContent, path) as string) : undefined);
  return { path: `c.${path}`, label, kind, ...(tokens.length ? { tokens } : {}), ...extra };
};

// ---- Plain-language labels for fields that are listed automatically ----------------------------------------------------
const LABELS: Record<string, string> = {
  heading: "heading", title: "title", body: "text", intro: "introduction", lead: "introduction", text: "text", note: "note", button: "button",
  status: "status label", label: "label", description: "description", attribution: "credit line", chip: "tag", name: "name", category: "group name",
  destination: "place", estimate: "travel time", group: "group", value: "value", ownershipNote: "ownership note", typeLabel: "type of home",
  groupLabel: "group", unitCountText: "number of homes", completionText: "completion note", bedroomsNote: "bedrooms note", travelNote: "travel time note",
  cta: "button", skip: "skip link", closeMenu: "close menu button", allProjects: "link to all developments", message: "message", messageGeneral: "message on other pages",
  bodyGeneral: "text on other pages", footnote: "note at the bottom", close: "close button", open: "button", hello: "greeting in the header", plansNote: "floor plans note",
  visitNote: "visit note", visitReach: "reach-out line", bandHeading: "banner heading", bandBody: "banner text", bandLink: "banner link", planLink: "link to this development",
  otherLink: "link to the other development", clear: "clear details link", homeBody: "text on the home page", seeHomes: "See the homes button", askAbout: "Ask about link",
  askFloorPlans: "Ask for floor plans button", floorPlanPlaceholder: "floor plans placeholder", floorPlanDisclaimer: "floor plan disclaimer", masterplanDisclaimer: "masterplan disclaimer",
  upcomingNote: "note for upcoming amenities", plannedNote: "note for planned amenities", regulatoryHeading: "registration details heading", openMaps: "map link",
  galleryAll: "gallery, all", showMore: "show more button", compareShow: "compare button", compareHide: "hide comparison button", alsoHeading: "heading for the other development",
  pillarsHeading: "heading", roomsHeading: "rooms heading", unitTypes: "unit types heading", prev: "previous button", next: "next button", play: "play button",
  floorArea: "floor area", lotArea: "lot area", baths: "toilets and baths", carports: "carports", bedrooms: "bedrooms", extras: "extras", type: "type",
  aerial: "aerial", exterior_render: "exteriors", interior_render: "interiors", actual_photo: "actual photos", amenity: "amenities", masterplan: "masterplan",
  available: "available", upcoming: "upcoming", phase_dependent: "planned", overview: "overview", homes: "homes", amenities: "amenities", location: "location", gallery: "gallery", plans: "floor plans", visit: "visit",
  projects: "our projects", about: "about", contact: "contact", menu: "menu", home: "home", explore: "explore button", featureCta: "development button", featureLink: "development link",
  copyright: "copyright line", privacy: "privacy link", terms: "terms link", legalHeading: "legal heading", operatedBy: "who runs the website", reference: "reference note",
  name_: "name", division: "division", descriptor: "description", draftBanner: "draft banner", perksHeading: "heading above the list", continue: "continue button",
  success: "message after sending", successGeneral: "message after sending, general", error: "error message", rateLimited: "too many tries message", sending: "sending label",
  liveAnnouncement: "screen reader announcement", dismiss: "dismiss link", firstName: "first name", mobile: "mobile number", email: "email", optional: "optional tag", country: "country code",
  visitButton: "site visit button", visitHeading: "site visit pop-up heading", visitBody: "site visit pop-up text", visitBodyGeneral: "site visit pop-up text, general", visitFootnote: "site visit note",
  whatsapp: "WhatsApp message for a quote", whatsappGeneral: "WhatsApp message for a quote, general", emailSubject: "email subject for a quote", emailSubjectGeneral: "email subject for a quote, general",
  visitWhatsapp: "WhatsApp message for a site visit", visitWhatsappGeneral: "WhatsApp message for a site visit, general", visitEmailSubject: "email subject for a site visit", visitEmailSubjectGeneral: "email subject for a site visit, general",
  emailRequired: "email required message", interestLabel: "interest label", notSure: "not sure option", details: "details", general: "general", letter: "letter",
};
const singular = (k: string): string => (k.endsWith("ies") ? `${k.slice(0, -3)}y` : k.endsWith("s") ? k.slice(0, -1) : k);
const humanize = (k: string): string => k.replace(/([A-Z])/g, " $1").replace(/[_-]+/g, " ").toLowerCase().trim();
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** "points.2" becomes "Point 3"; "items.0.text" becomes "Item 1, text". */
export function labelOf(rel: string): string {
  const seg = rel.split(".");
  const parts: string[] = [];
  for (let i = 0; i < seg.length; i++) {
    const k = seg[i];
    if (/^\d+$/.test(k)) { parts.push(`${singular(humanize(seg[i - 1] ?? "item"))} ${Number(k) + 1}`); continue; }
    if (/^\d+$/.test(seg[i + 1] ?? "")) continue; // the list name is folded into its numbered items
    parts.push(LABELS[k] ?? humanize(k));
  }
  return cap(parts.join(", "));
}
/** Every piece of text under a path, as dotted paths relative to that path. Skips ids, links, picture names and the like. */
function textUnder(root: unknown, base: string): string[] {
  const out: string[] = [];
  const skip = /^(id|key|slug|kind|href|src|poster|alt|theme|anchor|componentType|componentIds|mediaId|mediaIds|posterMediaId|coverMediaId|regulatoryScope|regulatory|availabilityStatus|isHoaAmenity|category|rooms|channels|specialists)$/;
  const walk = (v: unknown, path: string, last: string) => {
    if (typeof v === "string") { if (v.trim() && !skip.test(last)) out.push(path); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}.${i}`, String(i))); return; }
    if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (!skip.test(k)) walk(x, `${path}.${k}`, k); }
  };
  walk(getAt(root, base), base, base.split(".").pop() ?? base);
  return out;
}

function developmentPage(slug: string, title: string, blurb: string): EditablePage {
  const p = seedProjects.find((x) => x.slug === slug)!;
  const str = (rel: string): string | undefined => { const v = getAt(p, rel); return typeof v === "string" && v.trim() ? v : undefined; };
  const f = (rel: string, label?: string, kind?: FieldKind): EditableField => {
    const v = str(rel) ?? "";
    return { path: `p.${slug}.${rel}`, label: label ?? labelOf(rel), kind: kind ?? kindFor(v), ...(tokensIn(v).length ? { tokens: tokensIn(v) } : {}) };
  };
  const sections: EditableSection[] = [];
  const add = (sectionTitle: string, fields: EditableField[], ownerOnly = false): void => {
    const real = fields.filter((x) => str(x.path.slice(`p.${slug}.`.length)) !== undefined || x.path.startsWith("c."));
    if (real.length) sections.push({ title: sectionTitle, ...(ownerOnly ? { ownerOnly: true } : {}), fields: real });
  };
  const under = (base: string, only?: RegExp): EditableField[] => textUnder(p, base).filter((rel) => !only || only.test(rel)).map((rel) => f(rel));

  add("Top of the page", [f("headline", "Campaign line"), f("tagline", "Tagline", "text"), f("shortDescription", "Short description (shown on the home page and in search results)", "text"), f("locationShort", "Location line"), f("componentHighlights", "Highlights line shown on the home page")]);
  add("Development facts", [f("developerLine", "Developer line"), f("developmentSize", "Size of the development"), f("projectStatus", "Development status"), f("completionText", "Completion note"), f("locationText", "Address")], true);
  add("Overview", [f("overviewHeading", "Heading"), ...p.overview.map((_, i) => f(`overview.${i}`, `Paragraph ${i + 1}`, "text"))]);
  add("At a glance", p.keyFacts.flatMap((_, i) => [f(`keyFacts.${i}.value`, `Fact ${i + 1}, headline`), f(`keyFacts.${i}.label`, `Fact ${i + 1}, description`)]));

  // The campaign section and the lifestyle pillars (Cerulean)
  add("Campaign section", [f("positioning.heading", "Heading")]);
  add("Developer lines (quoted)", [f("positioning.lead", "Introduction", "text"), f("positioning.attribution", "Credit line"), ...p.positioning ? p.positioning.items.map((_: unknown, i: number) => f(`positioning.items.${i}.text`, `Line ${i + 1}`, "text")) : []], true);
  if (p.pillars?.length) {
    add("Lifestyle pillars", [c("project.pillarsHeading", "Section heading"), ...p.pillars.flatMap((x: { title: string }, i: number) => [f(`pillars.${i}.title`, `${x.title}, title`), f(`pillars.${i}.body`, `${x.title}, text`, "text")])]);
    add("Home Owners Association notes", p.pillars.flatMap((x: { title: string }, i: number) => [f(`pillars.${i}.ownershipNote`, `${x.title}, ownership note`, "text"), f(`pillars.${i}.chip`, `${x.title}, tag`)]), true);
  }

  // The homes
  const tabs = p.homes?.tabs ?? [];
  add("The homes", [f("homes.heading", "Heading"), f("homes.intro", "Introduction", "text"), ...tabs.flatMap((_: unknown, i: number) => [f(`homes.tabs.${i}.label`, `Tab ${i + 1}, name`), f(`homes.tabs.${i}.intro`, `Tab ${i + 1}, introduction`, "text"), ...(((tabs[i] as { notes?: string[] }).notes ?? []).map((__, j) => f(`homes.tabs.${i}.notes.${j}`, `Tab ${i + 1}, note ${j + 1}`))), f(`homes.tabs.${i}.video.title`, `Tab ${i + 1}, video title`)])]);
  p.components.forEach((comp, i) => {
    const feats = (comp.features ?? []).map((_: unknown, j: number) => f(`components.${i}.features.${j}`, `Feature ${j + 1}`));
    add(`Home: ${comp.name}`, [f(`components.${i}.name`, "Name"), f(`components.${i}.description`, "Description", "text"), ...feats]);
    add(`${comp.name}: facts and specifications`, [
      f(`components.${i}.typeLabel`, "Type of home"), f(`components.${i}.groupLabel`, "Group"), f(`components.${i}.status`, "Status label"), f(`components.${i}.unitCountText`, "Number of homes"),
      f(`components.${i}.completionText`, "Completion note"), f(`components.${i}.bedroomsNote`, "Bedrooms note", "text"),
      ...(comp.unitTypes ?? []).map((_: unknown, j: number) => f(`components.${i}.unitTypes.${j}`, `Unit type ${j + 1}`)),
      ...(comp.specRows ?? []).flatMap((_: unknown, j: number) => [f(`components.${i}.specRows.${j}.label`, `Specification ${j + 1}, name`), f(`components.${i}.specRows.${j}.value`, `Specification ${j + 1}, detail`)]),
      ...(comp.floorPlans ?? []).map((_: unknown, j: number) => f(`components.${i}.floorPlans.${j}.label`, `Floor plan ${j + 1}, caption`)),
    ], true);
  });

  // Amenities
  add("Amenities", [f("amenities.heading", "Heading"), f("amenities.intro", "Introduction", "text"), ...(p.amenities?.groups ?? []).flatMap((_: unknown, i: number) => [f(`amenities.groups.${i}.category`, `Group ${i + 1}, name`), f(`amenities.groups.${i}.intro`, `Group ${i + 1}, introduction`)])]);
  add("Amenity list", (p.amenities?.items ?? []).flatMap((it: { name: string }, i: number) => [f(`amenities.items.${i}.name`, `${it.name}, name`), f(`amenities.items.${i}.description`, `${it.name}, description`, "text")]));
  add("Featured amenity", under("features").filter((x) => !/status$/.test(x.path)));
  add("Featured amenity: status", under("features", /status$/), true);
  add("Architecture", under("architecture"));
  add("Interiors", under("interiors"));
  add("Standard deliverables", [f("deliverables.title", "Title")], true);

  // Location
  add("Location", [f("location.heading", "Heading"), ...p.location.body.map((_, i) => f(`location.body.${i}`, `Paragraph ${i + 1}`, "text"))]);
  add("Travel times", [f("location.travelNote", "Note above the list", "text"), ...(p.location.travelTimes ?? []).flatMap((t: { destination: string }, i: number) => [f(`location.travelTimes.${i}.destination`, `${t.destination}, place`), f(`location.travelTimes.${i}.estimate`, `${t.destination}, travel time`), f(`location.travelTimes.${i}.group`, `${t.destination}, group`)])], true);
  add("Visit section", under("visit"));

  return { key: slug, title, blurb, href: `/projects/${slug}`, sections };
}

/** Every piece of site-wide text under one group, with plain-language labels. */
const cUnder = (base: string, exclude?: RegExp): EditableField[] =>
  textUnder(seedContent, base)
    .filter((rel) => !exclude || !exclude.test(rel))
    .map((rel) => c(rel, labelOf(rel === base ? base.split(".").pop()! : rel.slice(base.length + 1)), kindFor(getAt(seedContent, rel) as string)));
const MARKED = /(floorPlanDisclaimer|masterplanDisclaimer|statusChips|upcomingNote|plannedNote|regulatoryHeading)/;

export const EDITABLE_PAGES: EditablePage[] = [
  {
    key: "home", title: "Home page", blurb: "The first page people see.", href: "/",
    sections: [
      { title: "Top of the page", fields: [c("home.eyebrow", "Small line above the headline"), c("home.heading", "Main headline"), c("home.support", "Line under the headline", "text")] },
      { title: "Welcome", fields: [c("home.intro", "Welcome paragraph", "text"), c("home.introLink", "Link under it")] },
      { title: "Find your kind of home", fields: [c("home.typeFinderHeading", "Heading"), c("home.typeFinderIntro", "Introduction", "text"), ...cUnder("home.typeNames")] },
      { title: "Closing banner", fields: [c("home.band.heading", "Heading"), c("home.band.body", "Message", "text"), c("home.band.button", "Button")] },
    ],
  },
  developmentPage("azure-north", "Azure North", "Everything on the Azure North page."),
  developmentPage("cerulean-residences", "Cerulean Residences", "Everything on the Cerulean Residences page."),
  {
    key: "about", title: "About", blurb: "Who you are and how you work with visitors.", href: "/about",
    sections: [
      { title: "Top of the page", fields: [c("about.heading", "Headline"), c("about.lede", "Introduction", "text")] },
      { title: "Your developments", fields: [c("about.developmentsHeading", "Heading"), c("about.developmentsIntro", "Introduction", "text")] },
      { title: "About you", fields: seedContent.about.intro.map((_, i) => c(`about.intro.${i}`, `Paragraph ${i + 1}`, "text")) },
      { title: "Meet the team", fields: [c("about.teamHeading", "Heading"), c("about.teamLede", "Short line under the heading", "text"), ...seedContent.about.teamBody.map((_, i) => c(`about.teamBody.${i}`, `Paragraph ${i + 1}`, "text"))] },
      { title: "How you work with visitors", fields: [c("about.stepsHeading", "Heading"), ...seedContent.about.steps.flatMap((_, i) => [c(`about.steps.${i}.title`, `Step ${i + 1}, title`), c(`about.steps.${i}.body`, `Step ${i + 1}, description`, "text")])] },
    ],
  },
  {
    key: "contact", title: "Contact", blurb: "How visitors reach you.", href: "/contact",
    sections: [
      { title: "Top of the page", fields: [c("contact.heading", "Headline"), c("contact.intro", "Introduction", "text")] },
      { title: "Ways to reach you", fields: [c("contact.directHeading", "Heading"), c("contact.directBody", "Message", "text")] },
      { title: "What you can do for visitors", fields: [c("contact.helpHeading", "Heading"), ...seedContent.contact.help.flatMap((_, i) => [c(`contact.help.${i}.title`, `Point ${i + 1}, title`), c(`contact.help.${i}.body`, `Point ${i + 1}, description`, "text")])] },
      { title: "Visit and developments", fields: [c("contact.visitHeading", "Visit heading"), c("contact.projectsHeading", "Heading above the development links"), c("contact.openMaps", "Map link")] },
      { title: "Inquiry form", fields: [c("contact.formHeading", "Form heading")] },
    ],
  },
  {
    key: "sitewide", title: "Menus and labels", blurb: "The menu, buttons and small pieces of text that appear on every page.", href: "/",
    sections: [
      { title: "Menu and header", fields: cUnder("nav") },
      { title: "Buttons on the home page", fields: [c("home.explore", "Explore button"), c("home.featureCta", "Development button"), c("home.featureLink", "Development link")] },
      { title: "Developments page", fields: cUnder("projectsIndex") },
      { title: "Page not found", fields: cUnder("notFound") },
      { title: "Welcome after sign-up", fields: cUnder("welcome") },
      { title: "Chat button", fields: cUnder("chat") },
      { title: "Get a quote and site visit pop-up", fields: cUnder("quote") },
      { title: "Labels on development pages", fields: cUnder("project", new RegExp(`${MARKED.source}|pillarsHeading`)) },
      { title: "Standard notes and disclaimers", ownerOnly: true, fields: cUnder("project", /^(?!.*(floorPlanDisclaimer|masterplanDisclaimer|statusChips|upcomingNote|plannedNote|regulatoryHeading))/) },
      { title: "Website name", ownerOnly: true, fields: cUnder("brand") },
    ],
  },
  {
    key: "popups", title: "Sign-up pop-up", blurb: "The pop-up visitors see on a development page, and the forms behind it.", href: "/projects/azure-north",
    sections: [
      { title: "Welcome pop-up", ownerOnly: true, fields: [
        c("prompt.gate.heading", "Heading", "line", { hint: "Keep {projectName}. It is replaced with the development's name." }),
        c("prompt.gate.body", "Message", "text", { hint: "Keep {projectName}. Say plainly why you ask for a name, number and email." }),
        c("prompt.gate.note", "Small note under the form", "text"),
        c("prompt.gate.button", "Button"),
        c("prompt.gate.continue", "Continue button"),
        c("prompt.gate.perksHeading", "Heading above the list"),
        ...seedContent.prompt.gate.perks.map((_, i) => c(`prompt.gate.perks.${i}`, `List item ${i + 1}`)),
      ] },
      { title: "Form labels and messages", ownerOnly: true, fields: [
        ...cUnder("prompt.fields"), ...cUnder("prompt.errors"),
        c("prompt.success", "Message after sending", "text"), c("prompt.successGeneral", "Message after sending, general", "text"),
        c("prompt.error", "Error message", "text"), c("prompt.rateLimited", "Too many tries message", "text"), c("prompt.sending", "Sending label"),
        c("prompt.liveAnnouncement", "Screen reader announcement", "text"), c("prompt.dismiss", "Dismiss link"), c("prompt.close", "Close button"),
      ] },
      { title: "Other forms", ownerOnly: true, fields: [...cUnder("prompt.details"), ...cUnder("prompt.visit"), ...cUnder("prompt.general")] },
    ],
  },
  {
    key: "legal", title: "Privacy and Terms", blurb: "The legal pages.", href: "/privacy",
    sections: [
      { title: "Draft banner", ownerOnly: true, fields: [c("legal.draftBanner", "Banner above the legal pages")] },
      { title: "Privacy Policy", ownerOnly: true, fields: cUnder("legal.privacy") },
      { title: "Terms of Use", ownerOnly: true, fields: cUnder("legal.terms") },
    ],
  },
  {
    key: "footer", title: "Footer", blurb: "The lines at the bottom of every page.", href: "/",
    sections: [{ title: "Footer", ownerOnly: true, fields: cUnder("footer") }],
  },
];

const BY_PATH = new Map<string, { field: EditableField; ownerOnly: boolean; page: EditablePage }>();
for (const page of EDITABLE_PAGES) for (const s of page.sections) for (const field of s.fields) {
  if (defaultFor(field.path) !== undefined) BY_PATH.set(field.path, { field, ownerOnly: !!s.ownerOnly, page });
}
export const editableField = (path: string) => BY_PATH.get(path);
export const isEditablePath = (path: string) => BY_PATH.has(path);
export const pageOfPath = (path: string) => BY_PATH.get(path)?.page;

const WHY: Record<string, string> = {
  guaranteed: "it promises an outcome", roi: "it talks about returns", "return on investment": "it talks about returns",
  appreciation: "it talks about returns", "rental yield": "it talks about returns", "passive income": "it talks about returns",
  "best investment": "it makes a claim we can't back up", "lowest price": "it makes a pricing claim", cheapest: "it makes a pricing claim",
  hurry: "it adds pressure", "limited time": "it adds pressure", "last few units": "it adds pressure", "sold out soon": "it adds pressure",
  "act now": "it adds pressure", "don't miss": "it adds pressure", "instant approval": "it promises an outcome", "no down payment": "it makes a pricing claim",
};

/** A plain-language reason this text can't be saved, or null when it is fine. Used by the server and the screen. */
export function textProblem(path: string, raw: string): string | null {
  const meta = BY_PATH.get(path);
  if (!meta) return "That text can't be changed here.";
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return "This can't be left empty. Use Restore original instead.";
  const max = meta.field.kind === "line" ? 180 : 1200;
  if (text.length > max) return `Please keep this under ${max} characters. It is ${text.length} now.`;
  const hits = bannedHits(text);
  if (hits.length) {
    const w = hits[0];
    const why = WHY[w] ?? "it makes a promise or adds pressure we avoid";
    return `Please reword this. “${w.startsWith("\\") ? "that phrase" : w}” isn't allowed because ${why}.`;
  }
  for (const t of meta.field.tokens ?? []) if (!text.includes(t)) return `Please keep ${t} in this text. It is filled in automatically.`;
  return null;
}

export const cleanText = (raw: string): string => raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

// ---- Photos --------------------------------------------------------------------------------------------------------
export interface ImageSlot { path: string; label: string; hint?: string }
export interface ImageGroup { key: string; title: string; href: string; slots: ImageSlot[] }

function developmentImages(slug: string, title: string): ImageGroup {
  const p = seedProjects.find((x) => x.slug === slug)!;
  const slot = (path: string, label: string, hint?: string): ImageSlot => ({ path: `p.${slug}.${path}`, label, hint });
  return {
    key: slug, title, href: `/projects/${slug}`,
    slots: [
      slot("heroMediaId", "Main photo at the top of the page", "Wide photo, best at 1920 pixels across. The headline sits on the lower left."),
      slot("featureMediaId", "Photo on the home page", "Shown large beside the development's introduction on the home page."),
      slot("thumbMediaId", "Small photo in menus and links", "Used in the phone menu and in the box that links to this development."),
      ...p.components.map((c, i) => slot(`components.${i}.coverMediaId`, `${c.name}: photo`, "Shown on the card for this home.")),
      slot("location.mapMediaId", "Location map"),
    ],
  };
}

export const EDITABLE_IMAGES: ImageGroup[] = [
  developmentImages("azure-north", "Azure North"),
  developmentImages("cerulean-residences", "Cerulean Residences"),
  { key: "about", title: "About", href: "/about", slots: [{ path: "c.about.bannerMediaId", label: "Wide photo under the headline" }, { path: "c.about.teamPhotoMediaId", label: "Sales team photo", hint: "Shown beside the text at its own shape with no cropping. A wide photo at least 1200 pixels across stays sharpest. Each website can have its own." }] },
  { key: "contact", title: "Contact", href: "/contact", slots: [{ path: "c.contact.mediaId", label: "Photo beside the contact options" }] },
];

const IMAGE_PATHS = new Set<string>();
for (const g of EDITABLE_IMAGES) for (const s of g.slots) if (defaultFor(s.path) !== undefined) IMAGE_PATHS.add(s.path);
export const isImagePath = (path: string) => IMAGE_PATHS.has(path);
export const imageGroupOfPath = (path: string) =>
  EDITABLE_IMAGES.find((g) => g.slots.some((s) => s.path === path)) ?? (isGalleryPath(path) ? EDITABLE_IMAGES.find((g) => g.key === gallerySlug(path)) : undefined);
export const imageSlot = (path: string) => { for (const g of EDITABLE_IMAGES) for (const s of g.slots) if (s.path === path) return s; return undefined; };
