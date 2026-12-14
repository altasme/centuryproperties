import { useEffect, useState } from "react";
import { store } from "./storage";

export type Visitor = { firstName: string; projectSlug: string | null };

// Read after mount so the prerendered HTML stays identical for everyone (no hydration mismatch).
export function useVisitor(): Visitor | null {
  const [v, setV] = useState<Visitor | null>(null);
  useEffect(() => {
    const read = () => setV(store.visitor());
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
