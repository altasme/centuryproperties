import { useEffect, useState } from "react";
import { getContent } from "../../content/getContent";
import { runtimeConfig, type RuntimeConfig } from "../../lib/site";
import { track } from "../../lib/analytics";
import { useSpecialists } from "../../lib/useSpecialists";
import { href, shown } from "../inquiry/ContactChannels";

/** PH-07: per-site contact rows (★C7). The specialist channels for the domain being viewed, plus address and hours when a site has them. */
export function ContactRows({ light = false }: { light?: boolean }) {
  const specialists = useSpecialists();
  const [contact, setContact] = useState<RuntimeConfig["contact"]>(null);
  useEffect(() => setContact(runtimeConfig().contact), []);
  const channels = specialists[0]?.channels ?? [];
  if (!channels.length && !contact?.address && !contact?.hours) return <div data-placeholder="PH-07" hidden />;
  const link = light ? "text-white/90 hover:text-white hover:underline underline-offset-4" : "text-ink hover:underline";
  const text = getContent().chat.messageGeneral;
  return (
    <ul className={`mt-6 space-y-2.5 text-[15px] ${light ? "text-white/80" : "text-muted"}`}>
      {channels.map((c) => (
        <li key={c.kind + c.value}>
          <a className={link} href={href(c.kind, c.value, undefined, text)} target={c.kind === "call" || c.kind === "viber" || c.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer"
            onClick={() => track("quote_contact", { channel: c.kind })}>
            {c.label}{shown(c.kind, c.value) ? `: ${shown(c.kind, c.value)}` : ""}
          </a>
        </li>
      ))}
      {contact?.address && <li>{contact.address}</li>}
      {contact?.hours && <li>{contact.hours}</li>}
    </ul>
  );
}
