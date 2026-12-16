import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ContactChannels } from "./ContactChannels";
import { getContent, fill } from "../../content/getContent";
import { useSpecialists } from "../../lib/useSpecialists";
import { track } from "../../lib/analytics";

export type QuoteRequest = { homeName?: string; projectSlug?: string; componentSlug?: string; mode?: "quote" | "visit"; opener?: HTMLElement | null };
export const QUOTE_EVENT = "cp-quote";
export const openQuote = (r: QuoteRequest) => window.dispatchEvent(new CustomEvent(QUOTE_EVENT, { detail: r }));

/** The contact pop-up for "Get a quote" and "Request a site visit": the visitor picks how to reach a specialist. Same pop-up, wording follows the mode. Always closable; no form, no data collected. */
export function QuoteDialog() {
  const q = getContent().quote;
  const specialists = useSpecialists();
  const [req, setReq] = useState<QuoteRequest | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const on = (e: Event) => { const r = (e as CustomEvent<QuoteRequest>).detail; opener.current = r.opener ?? (document.activeElement as HTMLElement); setReq(r); track("quote_open", { project: r.projectSlug, component: r.componentSlug, mode: r.mode ?? "quote" }); };
    window.addEventListener(QUOTE_EVENT, on);
    return () => window.removeEventListener(QUOTE_EVENT, on);
  }, []);

  const close = () => { setReq(null); opener.current?.focus?.(); };

  useEffect(() => {
    if (!req) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href],button")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", key); };
  }, [req]);

  if (!req || !specialists.length) return null;
  const visit = req.mode === "visit";
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <button aria-label={q.close} tabIndex={-1} onClick={close} className="absolute inset-0 cursor-default bg-teal/70 motion-safe:animate-[fade_250ms_ease-out]" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="quote-h"
        className="relative max-h-[92svh] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-t-2xl bg-white px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 shadow-[0_24px_70px_rgba(0,0,0,0.35)] motion-safe:animate-[rise_350ms_cubic-bezier(.2,.8,.2,1)] sm:rounded-lg">
        <button onClick={close} aria-label={q.close} className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/70 hover:bg-black/5 hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--cp-green)]">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <h2 id="quote-h" className="pr-10 font-display text-[26px] leading-[1.15] text-ink">{visit ? q.visitHeading : q.heading}</h2>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
          {visit
            ? (req.homeName ? fill(q.visitBody, { homeName: req.homeName }) : q.visitBodyGeneral)
            : (req.homeName ? fill(q.body, { homeName: req.homeName }) : q.bodyGeneral)}
        </p>
        <ContactChannels homeName={req.homeName} projectSlug={req.projectSlug} componentSlug={req.componentSlug} mode={visit ? "visit" : "quote"} />
        <p className="mt-5 text-[13.5px] leading-relaxed text-muted">{visit ? q.visitFootnote : q.footnote}</p>
      </div>
    </div>
  );
}
