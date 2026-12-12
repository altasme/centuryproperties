// The only way public components read content (spec §5).
// Build order: published.json snapshot (from R2, when present at build) then seed.ts fallback.
// Publish rules (§12): components without LTS and AA numbers are hidden in production builds.
// Preview builds (VITE_PREVIEW_UNVERIFIED=1) show them with a visible "preview only" marker.
import { projects as seedProjects, content as seedContent } from "./seed";
import mediaList from "./media.generated.json";
import type { Media, Project, ProjectComponent, SiteContent } from "./types";
import { checkComponent, checkProject } from "./validate";

export const PREVIEW_UNVERIFIED = import.meta.env.VITE_PREVIEW_UNVERIFIED === "1";

export interface PublicComponent extends ProjectComponent { unverified: boolean }
export interface PublicProject extends Omit<Project, "components"> { components: PublicComponent[] }

const media = new Map<string, Media>((mediaList as Media[]).map((m) => [m.id, m]));

function publish(p: Project): PublicProject | null {
  if (!p.isPublished || checkProject(p).length) return null;
  const components = p.components
    .filter((c) => c.isPublished)
    .map((c) => ({ ...c, unverified: !checkComponent(p, c).ok }))
    .filter((c) => PREVIEW_UNVERIFIED || !c.unverified)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  return { ...p, components };
}

const published: PublicProject[] = seedProjects
  .map(publish)
  .filter((p): p is PublicProject => !!p)
  .sort((a, b) => a.displayOrder - b.displayOrder);

export function getProjects(): PublicProject[] { return published; }
export function getFlagships(): PublicProject[] { return published.filter((p) => p.isFlagship).slice(0, 2); }
export function getProject(slug: string): PublicProject | undefined { return published.find((p) => p.slug === slug); }
export function getContent(): SiteContent { return seedContent; }
export function getMedia(id: string | null | undefined): Media | undefined { return id ? media.get(id) : undefined; }
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
