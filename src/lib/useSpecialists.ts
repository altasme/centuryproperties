import { useEffect, useState } from "react";
import { getContent } from "../content/getContent";
import type { Specialist } from "../content/types";
import { runtimeConfig } from "./site";

/**
 * The specialists for the site (domain) being viewed. The first render uses the build seed so it matches the prerendered
 * HTML; after mount the per-site list injected by the edge from the `websites` table replaces it (Website B differs from A).
 */
export function useSpecialists(): Specialist[] {
  const [list, setList] = useState<Specialist[]>(getContent().quote.specialists);
  useEffect(() => {
    const s = runtimeConfig().contact?.specialists;
    if (s && s.length) setList(s);
  }, []);
  return list;
}
