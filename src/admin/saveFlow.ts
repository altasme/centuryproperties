import { api, type Site } from "./api";

export interface Loaded { site: Site; live: Record<string, string>; draft: Record<string, string | null> }

/**
 * Saves changes, and for people who may publish, puts exactly those changes live in the same step.
 * Other waiting changes on the website are left alone.
 */
export async function saveChanges(site: string, changes: Record<string, string | null>, publish: boolean): Promise<{ loaded: Loaded; published: boolean }> {
  let loaded = await api<Loaded>("/content", { method: "PUT", body: { site, changes } });
  if (!publish) return { loaded, published: false };
  const paths = Object.keys(changes).filter((p) => p in loaded.draft);
  if (!paths.length) return { loaded, published: false }; // what was saved already matches the live website
  loaded = await api<Loaded>("/content/publish", { method: "POST", body: { site, paths } });
  return { loaded, published: true };
}
