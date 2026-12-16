import { Globe, Mail, MessageCircle, MessageSquare, Phone, type LucideIcon } from "lucide-react";
import { track } from "../../lib/analytics";
import { useSpecialists } from "../../lib/useSpecialists";
import { getContent, fill } from "../../content/getContent";

export type Kind = "call" | "viber" | "whatsapp" | "email" | "messenger" | "facebook";
export const ICON: Record<Kind, LucideIcon> = { call: Phone, viber: MessageCircle, whatsapp: MessageCircle, email: Mail, messenger: MessageSquare, facebook: Globe };
const digits = (v: string) => v.replace(/[^\d]/g, "");
/** 09xx numbers to international form without the plus (639xx...). */
const intl = (v: string) => { const d = digits(v); return d.startsWith("0") ? "63" + d.slice(1) : d; };

export type ContactMode = "quote" | "visit";

/** The message and email subject a contact link starts with. The wording lives in the content, so the admin can edit it. */
export function messagesFor(mode: ContactMode, home?: string): { text: string; subject: string } {
  const q = getContent().quote;
  const v = { homeName: home ?? "" };
  if (mode === "visit") return { text: home ? fill(q.visitWhatsapp, v) : q.visitWhatsappGeneral, subject: home ? fill(q.visitEmailSubject, v) : q.visitEmailSubjectGeneral };
  return { text: home ? fill(q.whatsapp, v) : q.whatsappGeneral, subject: home ? fill(q.emailSubject, v) : q.emailSubjectGeneral };
}

export function href(kind: Kind, value: string, home?: string, text?: string, mode: ContactMode = "quote"): string {
  const { text: defaultText, subject } = messagesFor(mode, home);
  switch (kind) {
    case "call": return `tel:+${intl(value)}`;
    case "viber": return `viber://chat?number=%2B${intl(value)}`;
    case "whatsapp": return `https://wa.me/${intl(value)}?text=${encodeURIComponent(text ?? defaultText)}`;
    case "email": return `mailto:${value}?subject=${encodeURIComponent(subject)}`;
    case "messenger": return `https://m.me/${value}`;
    default: return value;
  }
}
export const shown = (kind: Kind, value: string) => (kind === "call" || kind === "viber" || kind === "whatsapp" || kind === "email") ? value : "";


/** The specialist contact channels as tappable rows. Used by the quote pop-up and the Contact page. */
export function ContactChannels({ homeName, projectSlug, componentSlug, variant = "card", mode = "quote" }: { homeName?: string; projectSlug?: string; componentSlug?: string; variant?: "card" | "dark"; mode?: ContactMode }) {
  const specialists = useSpecialists();
  if (variant === "dark") {
    return (
      <>
        {specialists.map((s) => (
          <ul key={s.name} className="flex flex-wrap gap-3">
            {s.channels.filter((c) => c.kind !== "facebook").map((c) => {
              const Icon = ICON[c.kind];
              return (
                <li key={c.kind + c.value}>
                  <a href={href(c.kind, c.value, homeName, undefined, mode)} target={c.kind === "call" || c.kind === "viber" || c.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer"
                    onClick={() => track("quote_contact", { channel: c.kind, project: projectSlug, component: componentSlug, mode })}
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-md border border-white/60 px-5 text-[16px] font-semibold text-white transition-colors hover:bg-white hover:text-[color:var(--p-deep)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--p-deep)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />{c.label}
                  </a>
                </li>
              );
            })}
          </ul>
        ))}
      </>
    );
  }
  return (
    <>
      {specialists.map((s) => (
        <div key={s.name} className="mt-5">
          <p className="text-[16px] font-semibold text-ink">{s.name}</p>
          <p className="text-[14.5px] text-muted">{s.role}</p>
          <ul className="mt-3 grid gap-2.5">
            {s.channels.map((c) => {
              const Icon = ICON[c.kind];
              return (
                <li key={c.kind + c.value}>
                  <a href={href(c.kind, c.value, homeName, undefined, mode)} target={c.kind === "call" || c.kind === "viber" || c.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer"
                    onClick={() => track("quote_contact", { channel: c.kind, project: projectSlug, component: componentSlug, mode })}
                    className="flex min-h-14 items-center gap-3 rounded-md border border-line bg-white px-4 text-ink transition-colors hover:border-cp-green hover:bg-[color:var(--p-tint,#EEF5F4)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--cp-green)]">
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
    </>
  );
}
