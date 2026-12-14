import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, X } from "lucide-react";
import { getContent, getProject, fill } from "../../content/getContent";
import { track } from "../../lib/analytics";
import { PROMPT } from "../../config/inquiry";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { useCaptured } from "../../lib/inquiry/useVisitor";
import { useSpecialists } from "../../lib/useSpecialists";
import { href, ICON, shown, type Kind } from "./ContactChannels";

const KINDS: Kind[] = ["messenger", "viber", "whatsapp", "call"];

/** Floating chat launcher. Opens a small panel of apps (Messenger, Viber, WhatsApp, mobile). Collects nothing. */
export function ChatWidget() {
  const c = getContent();
  const { pathname } = useLocation();
  const { state, pageContext } = useInquiry();
  const captured = useCaptured();
  const specialists = useSpecialists();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const onProject = pathname.startsWith("/projects/");
  const project = pageContext.projectSlug ? getProject(pageContext.projectSlug) : undefined;

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const away = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", away); };
  }, [open]);

  // The required sign-up step comes first on project pages; the widget joins once it is done.
  if (pathname.startsWith("/admin") || state.open || (PROMPT.required && onProject && !captured)) return null;

  const s = c.chat;
  const spec = specialists[0];
  const channels = spec ? KINDS.map((k) => spec.channels.find((ch) => ch.kind === k)).filter((x): x is NonNullable<typeof x> => !!x) : [];
  if (!channels.length) return null;
  const text = project ? fill(s.message, { projectName: project.name }) : s.messageGeneral;
  const lift = !captured && !onProject ? "bottom-[5.25rem] lg:bottom-6" : "bottom-5 lg:bottom-6";

  return (
    <div ref={root} className={`fixed right-4 z-40 flex flex-col items-end gap-3 lg:right-6 ${lift}`}>
      {open && (
        <div role="dialog" aria-label={s.heading} className="w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-line bg-white p-5 shadow-[0_18px_48px_rgba(4,40,36,0.22)]">
          <p className="text-[18px] font-semibold text-ink">{s.heading}</p>
          <p className="mt-1.5 text-[15px] leading-snug text-muted">{s.body}</p>
          <ul className="mt-4 grid gap-2">
            {channels.map((ch) => {
              const Icon = ICON[ch.kind];
              return (
                <li key={ch.kind}>
                  <a href={href(ch.kind, ch.value, undefined, text)} target={ch.kind === "call" || ch.kind === "viber" ? undefined : "_blank"} rel="noopener noreferrer"
                    onClick={() => track("quote_contact", { channel: ch.kind, project: pageContext.projectSlug ?? undefined })}
                    className="flex min-h-12 items-center gap-3 rounded-md border border-line px-3.5 text-ink transition-colors hover:border-cp-green hover:bg-[color:var(--p-tint,#EEF5F4)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--cp-green)]">
                    <Icon className="h-5 w-5 shrink-0 text-cp-green" aria-hidden="true" />
                    <span className="flex flex-col leading-tight">
                      <span className="text-[16px] font-semibold">{ch.label}</span>
                      {shown(ch.kind, ch.value) && <span className="text-[14px] text-muted">{shown(ch.kind, ch.value)}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? s.close : s.open}
        className="inline-flex min-h-14 items-center gap-2.5 rounded-full bg-cp-green px-5 text-[16px] font-semibold text-white shadow-[0_10px_28px_rgba(4,40,36,0.28)] transition-colors hover:bg-[color:var(--cp-green-deep)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2">
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <MessageCircle className="h-5 w-5" aria-hidden="true" />}
        <span className={open ? "sr-only sm:not-sr-only" : ""}>{open ? s.close : s.open}</span>
      </button>
    </div>
  );
}
