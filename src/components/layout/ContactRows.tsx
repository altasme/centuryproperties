import { useEffect, useState } from "react";
import { runtimeConfig, type RuntimeConfig } from "../../lib/site";

/** PH-07: per-site contact rows (★C7). Hidden until the site record has contact_json. */
export function ContactRows({ light = false }: { light?: boolean }) {
  const [contact, setContact] = useState<RuntimeConfig["contact"]>(null);
  useEffect(() => setContact(runtimeConfig().contact), []);
  if (!contact) return <div data-placeholder="PH-07" hidden />;
  const link = light ? "text-white/85 hover:text-white hover:underline" : "text-ink hover:underline";
  return (
    <ul className={`mt-6 space-y-2 text-[15px] ${light ? "text-white/80" : "text-muted"}`}>
      {contact.phone && <li><a className={link} href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a></li>}
      {contact.email && <li><a className={link} href={`mailto:${contact.email}`}>{contact.email}</a></li>}
      {contact.address && <li>{contact.address}</li>}
      {contact.hours && <li>{contact.hours}</li>}
      {contact.socials?.map((s) => <li key={s.url}><a className={link} href={s.url} rel="noopener" target="_blank">{s.label}</a></li>)}
    </ul>
  );
}
