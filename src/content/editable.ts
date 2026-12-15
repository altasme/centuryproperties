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

const c = (path: string, label: string, kind: FieldKind = "line", extra: Partial<EditableField> = {}): EditableField => ({ path: `c.${path}`, label, kind, ...extra });

function developmentPage(slug: string, title: string, blurb: string): EditablePage {
  const p = seedProjects.find((x) => x.slug === slug)!;
  const f = (path: string, label: string, kind: FieldKind = "line"): EditableField => ({ path: `p.${slug}.${path}`, label, kind });
  const top: EditableField[] = [];
  if (typeof p.headline === "string") top.push(f("headline", "Campaign line"));
  top.push(f("tagline", "Tagline", "text"), f("shortDescription", "Short description (shown on the home page and in search results)", "text"));
  return {
    key: slug, title, blurb, href: `/projects/${slug}`,
    sections: [
      { title: "Top of the page", fields: top },
      { title: "Overview", fields: [f("overviewHeading", "Heading"), ...p.overview.map((_, i) => f(`overview.${i}`, `Paragraph ${i + 1}`, "text"))] },
      { title: "At a glance", fields: p.keyFacts.flatMap((_, i) => [f(`keyFacts.${i}.value`, `Fact ${i + 1}, headline`), f(`keyFacts.${i}.label`, `Fact ${i + 1}, description`)]) },
      { title: "The homes", fields: [f("homes.heading", "Heading"), f("homes.intro", "Introduction", "text")] },
      { title: "Amenities", fields: [f("amenities.heading", "Heading"), f("amenities.intro", "Introduction", "text")] },
      { title: "Location", fields: [f("location.heading", "Heading"), ...p.location.body.map((_, i) => f(`location.body.${i}`, `Paragraph ${i + 1}`, "text"))] },
    ],
  };
}

export const EDITABLE_PAGES: EditablePage[] = [
  {
    key: "home", title: "Home page", blurb: "The first page people see.", href: "/",
    sections: [
      { title: "Top of the page", fields: [c("home.eyebrow", "Small line above the headline"), c("home.heading", "Main headline"), c("home.support", "Line under the headline", "text")] },
      { title: "Welcome", fields: [c("home.intro", "Welcome paragraph", "text"), c("home.introLink", "Link under it")] },
      { title: "Find your kind of home", fields: [c("home.typeFinderHeading", "Heading"), c("home.typeFinderIntro", "Introduction", "text")] },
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
      { title: "Who visitors are talking to", ownerOnly: true, fields: [c("about.sellerHeading", "Heading"), c("about.sellerBody", "Message", "text")] },
    ],
  },
  {
    key: "contact", title: "Contact", blurb: "How visitors reach you.", href: "/contact",
    sections: [
      { title: "Top of the page", fields: [c("contact.heading", "Headline"), c("contact.intro", "Introduction", "text")] },
      { title: "Ways to reach you", fields: [c("contact.directHeading", "Heading"), c("contact.directBody", "Message", "text")] },
      { title: "What you can do for visitors", fields: [c("contact.helpHeading", "Heading"), ...seedContent.contact.help.flatMap((_, i) => [c(`contact.help.${i}.title`, `Point ${i + 1}, title`), c(`contact.help.${i}.body`, `Point ${i + 1}, description`, "text")])] },
      { title: "Visit and developments", fields: [c("contact.visitHeading", "Visit heading"), c("contact.projectsHeading", "Heading above the development links")] },
      { title: "Inquiry form", fields: [c("contact.formHeading", "Form heading")] },
    ],
  },
  {
    key: "popups", title: "Welcome pop-up", blurb: "The first message visitors see on a development page.", href: "/projects/azure-north",
    sections: [
      {
        title: "Welcome pop-up", ownerOnly: true,
        fields: [
          c("prompt.gate.heading", "Heading", "line", { tokens: ["{projectName}"], hint: "Keep {projectName}. It is replaced with the development's name." }),
          c("prompt.gate.body", "Message", "text", { tokens: ["{projectName}"], hint: "Keep {projectName}. Say plainly why you ask for a name and number." }),
          c("prompt.gate.note", "Small note under the form"),
          c("prompt.gate.button", "Button", "line", { tokens: ["{projectName}"] }),
        ],
      },
    ],
  },
  {
    key: "footer", title: "Footer", blurb: "The lines at the bottom of every page.", href: "/",
    sections: [{ title: "Footer", ownerOnly: true, fields: [c("footer.operatedBy", "Who runs the website", "text"), c("footer.reference", "Reference note", "text")] }],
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
  { key: "about", title: "About", href: "/about", slots: [{ path: "c.about.bannerMediaId", label: "Wide photo under the headline" }, { path: "c.about.teamPhotoMediaId", label: "Sales team photo" }] },
  { key: "contact", title: "Contact", href: "/contact", slots: [{ path: "c.contact.mediaId", label: "Photo beside the contact options" }] },
];

const IMAGE_PATHS = new Set<string>();
for (const g of EDITABLE_IMAGES) for (const s of g.slots) if (defaultFor(s.path) !== undefined) IMAGE_PATHS.add(s.path);
export const isImagePath = (path: string) => IMAGE_PATHS.has(path);
export const imageGroupOfPath = (path: string) =>
  EDITABLE_IMAGES.find((g) => g.slots.some((s) => s.path === path)) ?? (isGalleryPath(path) ? EDITABLE_IMAGES.find((g) => g.key === gallerySlug(path)) : undefined);
export const imageSlot = (path: string) => { for (const g of EDITABLE_IMAGES) for (const s of g.slots) if (s.path === path) return s; return undefined; };
