// The only way public components read content (spec §5).
// Build order: published.json snapshot (from R2, when present at build) then seed.ts fallback.
// Client override 2026-12-14: homes are shown whether or not their LTS and AA numbers are on file (spec §0.5, §12.1 relaxed).
// Numbers that are on file still render through lib/regulatory.ts; nothing is shown for numbers that are not.
import { projects as seedProjects, content as seedContent } from "./seed";
import mediaList from "./media.generated.json";
import type { Media, Project, ProjectComponent, SiteContent } from "./types";
import { checkComponent, checkProject } from "./validate";
import { applyOverrides } from "./editable";

export interface PublicComponent extends ProjectComponent { unverified: boolean }
export interface PublicProject extends Omit<Project, "components"> { components: PublicComponent[] }

const media = new Map<string, Media>((mediaList as Media[]).map((m) => [m.id, m]));

function publish(p: Project): PublicProject | null {
  if (!p.isPublished || checkProject(p).length) return null;
  const components = p.components
    .filter((c) => c.isPublished)
    .map((c) => ({ ...c, unverified: !checkComponent(p, c).ok }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
  return { ...p, components };
}

const buildPublished = (): PublicProject[] => seedProjects
  .map(publish)
  .filter((p): p is PublicProject => !!p)
  .sort((a, b) => a.displayOrder - b.displayOrder);
let published: PublicProject[] = buildPublished();

// Text this website's admins have changed arrives as <script id="cp-content"> from the edge. The page first hydrates with
// the original wording (so it matches the pre-built HTML exactly), then activateEdits() swaps in the saved text once.
let pending: { e: Record<string, string>; m: Record<string, { alt: string; width: number; height: number; widths: number[]; category?: string | null }>; p: number } | null = null;
if (typeof document !== "undefined") {
  try { const raw = document.getElementById("cp-content")?.textContent; if (raw) pending = JSON.parse(raw); } catch { pending = null; }
}
let version = 0;
let previewing = false;
export const isPreview = (): boolean => previewing;
const listeners = new Set<() => void>();
export const subscribeContent = (cb: () => void): (() => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const contentVersion = (): number => version;
export function activateEdits(): void {
  if (!pending) return;
  for (const [id, m] of Object.entries(pending.m ?? {})) media.set(id, { id, project: "", category: (m.category ?? "overview") as Media["category"], alt: m.alt, caption: null, source: "upload", width: m.width, height: m.height, widths: m.widths });
  applyOverrides(pending.e ?? {});
  previewing = !!pending.p;
  pending = null;
  published = buildPublished();
  version += 1;
  listeners.forEach((l) => l());
}

export function getProjects(): PublicProject[] { return published; }
export function getFlagships(): PublicProject[] { return published.filter((p) => p.isFlagship).slice(0, 2); }
export function getProject(slug: string): PublicProject | undefined { return published.find((p) => p.slug === slug); }
export function getContent(): SiteContent { return seedContent; }
export function getMedia(id: string | null | undefined): Media | undefined { return id ? media.get(id) : undefined; }
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
