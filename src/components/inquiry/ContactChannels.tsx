import { Globe, Mail, MessageCircle, MessageSquare, Phone, type LucideIcon } from "lucide-react";
import { getContent } from "../../content/getContent";
import { track } from "../../lib/analytics";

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
export const shown = (kind: Kind, value: string) => (kind === "call" || kind === "viber" || kind === "whatsapp" || kind === "email") ? value : "";


/** The specialist contact channels as tappable rows. Used by the quote pop-up and the Contact page. */
export function ContactChannels({ homeName, projectSlug, componentSlug, firstFocus }: { homeName?: string; projectSlug?: string; componentSlug?: string; firstFocus?: boolean }) {
  const q = getContent().quote;
  return (
    <>
      {q.specialists.map((s) => (
        <div key={s.name} className="mt-5">
          <p className="text-[16px] font-semibold text-ink">{s.name}</p>
          <p className="text-[14.5px] text-muted">{s.role}</p>
          <ul className="mt-3 grid gap-2.5">
            {s.channels.map((c) => {
              const Icon = ICON[c.kind];
              return (
                <li key={c.kind + c.value}>
                  <a href={href(c.kind, c.value, homeName)} target={c.kind === "call" || c.kind === "viber" || c.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer"
                    onClick={() => track("quote_contact", { channel: c.kind, project: projectSlug, component: componentSlug })}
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
