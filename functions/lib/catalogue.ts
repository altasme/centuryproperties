import type { Env } from "./env";
import { projects as seedProjects } from "../../src/content/seed";

export interface Catalogue { projects: Map<string, Set<string>> }

/**
 * Published project and component slugs. D1 is the source once the admin has seeded it;
 * until then the build seed is used so leads keep their project association on preview.
 */
export async function loadCatalogue(env: Env): Promise<Catalogue> {
  const map = new Map<string, Set<string>>();
  try {
    const { results } = await env.DB.prepare(
      `SELECT p.slug AS project, c.slug AS component FROM projects p
       LEFT JOIN project_components c ON c.project_id = p.id AND c.is_published = 1
       WHERE p.is_published = 1`,
    ).all<{ project: string; component: string | null }>();
    for (const r of results) {
      if (!map.has(r.project)) map.set(r.project, new Set());
      if (r.component) map.get(r.project)!.add(r.component);
    }
  } catch { /* table empty or missing: fall through */ }
  if (map.size === 0) {
    for (const p of seedProjects) map.set(p.slug, new Set(p.components.map((c) => c.slug)));
  }
  return { projects: map };
}
