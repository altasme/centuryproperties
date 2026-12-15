import { useEffect, useState } from "react";
import { store } from "./storage";

export type Visitor = { firstName: string; projectSlug: string | null };

// "VAN" or "van" typed in capitals or lowercase reads as a name again: "Van".
export function tidyName(n: string): string {
  const t = n.trim();
  return t === t.toUpperCase() || t === t.toLowerCase() ? t.toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase()) : t;
}

// Read after mount so the prerendered HTML stays identical for everyone (no hydration mismatch).
export function useVisitor(): Visitor | null {
  const [v, setV] = useState<Visitor | null>(null);
  useEffect(() => {
    const read = () => { const x = store.visitor(); setV(x && { ...x, firstName: tidyName(x.firstName) }); };
    read();
    window.addEventListener("cp-visitor", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("cp-visitor", read); window.removeEventListener("storage", read); };
  }, []);
  return v;
}

/** True once the visitor has given their details on this device. Nothing should ask for them again. */
export function useCaptured(): boolean {
  const [c, setC] = useState(false);
  useEffect(() => {
    const read = () => setC(store.submitted());
    read();
    window.addEventListener("cp-visitor", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("cp-visitor", read); window.removeEventListener("storage", read); };
  }, []);
  return c;
}
