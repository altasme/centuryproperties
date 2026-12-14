import { useEffect, useRef, useState } from "react";
import { Globe, Mail, MessageCircle, MessageSquare, Phone, X, type LucideIcon } from "lucide-react";
import { getContent, fill } from "../../content/getContent";
import { track } from "../../lib/analytics";

export type QuoteRequest = { homeName?: string; projectSlug?: string; componentSlug?: string; opener?: HTMLElement | null };
export const QUOTE_EVENT = "cp-quote";
export const openQuote = (r: QuoteRequest) => window.dispatchEvent(new CustomEvent(QUOTE_EVENT, { detail: r }));

type Kind = "call" | "viber" | "whatsapp" | "email" | "messenger" | "facebook";
const ICON: Record<Kind, LucideIcon> = { call: Phone, viber: MessageCircle, whatsapp: MessageCircle, email: Mail, messenger: MessageSquare, facebook: Globe };
const digits = (v: string) => v.replace(/[^\d]/g, "");
/** 09xx numbers to international form without the plus (639xx...). */
const intl = (v: string) => { const d = digits(v); return d.startsWith("0") ? "63" + d.slice(1) : d; };

function href(kind: Kind, value: string, home?: string): string {
  const subject = home ? `Quote request: ${home}` : "Quote request";
  switch (kind) {
    case "call": return `tel:+${intl(value)}`;
    case "viber": return `viber://chat?number=%2B${intl(value)}`;
    case "whatsapp": return `https://wa.me/${intl(value)}?text=${encodeURIComponent(home ? `Hello, I'd like a quote for ${home}.` : "Hello, I'd like a quote.")}`;
    case "email": return `mailto:${value}?subject=${encodeURIComponent(subject)}`;
    case "messenger": return `https://m.me/${value}`;
    default: return value;
  }
}
const shown = (kind: Kind, value: string) => (kind === "call" || kind === "viber" || kind === "whatsapp" || kind === "email") ? value : "";

/** "Get a quote" contact pop-up: the visitor picks how to reach a specialist. Always closable; no form, no data collected. */
export function QuoteDialog() {
  const q = getContent().quote;
  const [req, setReq] = useState<QuoteRequest | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const on = (e: Event) => { const r = (e as CustomEvent<QuoteRequest>).detail; opener.current = r.opener ?? (document.activeElement as HTMLElement); setReq(r); track("quote_open", { project: r.projectSlug, component: r.componentSlug }); };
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

  if (!req || !q.specialists.length) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <button aria-label={q.close} tabIndex={-1} onClick={close} className="absolute inset-0 cursor-default bg-teal/70 motion-safe:animate-[fade_250ms_ease-out]" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="quote-h"
        className="relative max-h-[92svh] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-t-2xl bg-white px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 shadow-[0_24px_70px_rgba(0,0,0,0.35)] motion-safe:animate-[rise_350ms_cubic-bezier(.2,.8,.2,1)] sm:rounded-lg">
        <button onClick={close} aria-label={q.close} className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/70 hover:bg-black/5 hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--cp-green)]">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <h2 id="quote-h" className="pr-10 font-display text-[26px] leading-[1.15] text-ink">{q.heading}</h2>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{req.homeName ? fill(q.body, { homeName: req.homeName }) : q.bodyGeneral}</p>
        {q.specialists.map((s) => (
          <div key={s.name} className="mt-5">
            <p className="text-[16px] font-semibold text-ink">{s.name}</p>
            <p className="text-[14.5px] text-muted">{s.role}</p>
            <ul className="mt-3 grid gap-2.5">
              {s.channels.map((c) => {
                const Icon = ICON[c.kind];
                return (
                  <li key={c.kind + c.value}>
                    <a href={href(c.kind, c.value, req.homeName)} target={c.kind === "call" || c.kind === "viber" || c.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer"
                      onClick={() => track("quote_contact", { channel: c.kind, project: req.projectSlug, component: req.componentSlug })}
                      className="flex min-h-14 items-center gap-3 rounded-md border border-line px-4 text-ink transition-colors hover:border-cp-green hover:bg-[color:var(--p-tint,#EEF5F4)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--cp-green)]">
                      <Icon className="h-5 w-5 shrink-0 text-cp-green" aria-hidden="true" />
                      <span className="flex flex-col leading-tight">
                        <span className="text-[16px] font-semibold">{c.label}</span>
                        {shown(c.kind, c.value) && <span className="text-[14px] text-muted">{shown(c.kind, c.value)}</span>}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="mt-5 text-[13.5px] leading-relaxed text-muted">{q.footnote}</p>
      </div>
    </div>
  );
}
