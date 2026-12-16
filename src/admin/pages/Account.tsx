import { useEffect, useState } from "react";
import { CalendarDays, Check, Copy, Globe, Inbox, Mail, MessageCircle, MessageSquare, Phone, ArrowUpRight } from "lucide-react";
import { api, friendly } from "../api";
import { Button, Card, Modal, PageHeader, Pill, Spinner, useToast } from "../ui";

interface Service { key: string; name: string; status: "active" | "inactive"; detail: string; price: string | null }
interface AccountInfo {
  domains: { siteId: string; siteName: string; host: string }[];
  renewal: { date: string; amountPhp: number };
  services: Service[];
  contact: { whatsappViber: string };
  emailsToday: number;
}

const ICONS: Record<string, React.ReactNode> = {
  email_alerts: <Mail className="h-5 w-5" aria-hidden="true" />,
  sms: <MessageSquare className="h-5 w-5" aria-hidden="true" />,
  webmail: <Inbox className="h-5 w-5" aria-hidden="true" />,
};

const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
const longDate = (d: string) => new Date(`${d}T00:00:00+08:00`).toLocaleDateString("en-PH", { timeZone: "Asia/Manila", year: "numeric", month: "long", day: "numeric" });
const prettyNumber = (n: string) => { const d = n.replace(/\D/g, ""); return d.startsWith("63") && d.length === 12 ? `+63 ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : n; };

function UpgradeDialog({ service, info, onClose }: { service: Service; info: AccountInfo; onClose: () => void }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const number = info.contact.whatsappViber;
  const digits = number.replace(/\D/g, "");
  const domains = info.domains.map((d) => d.host).join(" and ");
  const message = `Hello, I'd like to upgrade ${service.name} for ${domains}.`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(number); setCopied(true); toast("Number copied."); setTimeout(() => setCopied(false), 2500); }
    catch { toast("Couldn't copy the number. You can type it in from the screen.", "error"); }
  };
  return (
    <Modal title={`Upgrade: ${service.name}`} onClose={onClose} width="max-w-md"
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <p className="text-[15px] leading-relaxed text-muted">Message us and we will take care of it for you. Tell us which website it is for and we will set it up.</p>
      <div className="mt-5 rounded-xl border border-line bg-ground/70 p-5">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">WhatsApp / Viber</p>
        <p className="mt-1.5 text-[26px] font-semibold leading-tight text-ink">{prettyNumber(number)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`https://wa.me/${digits}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-[14px] font-semibold text-white transition hover:bg-brand-hover">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />Open WhatsApp
          </a>
          <a href={`viber://chat?number=%2B${digits}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-inset ring-line transition hover:bg-ground">
            <Phone className="h-4 w-4" aria-hidden="true" />Open Viber
          </a>
          <Button variant="secondary" onClick={copy}>{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}{copied ? "Copied" : "Copy number"}</Button>
        </div>
      </div>
    </Modal>
  );
}

function ServiceCard({ s, info, onUpgrade }: { s: Service; info: AccountInfo; onUpgrade: () => void }) {
  const active = s.status === "active";
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${active ? "bg-brand/10 text-brand" : "bg-ground text-muted"}`}>{ICONS[s.key]}</span>
        <Pill className={active ? "bg-brand/10 text-brand ring-brand/25" : "bg-ground text-muted ring-line"}>{active ? "Active" : "Inactive"}</Pill>
      </div>
      <h3 className="mt-4 text-[16.5px] font-semibold text-ink">{s.name}</h3>
      <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{s.detail}</p>
      {s.key === "email_alerts" && <p className="mt-1 text-[14px] text-muted">{info.emailsToday === 0 ? "None sent today yet." : `${info.emailsToday} sent today.`}</p>}
      {s.price && <p className="mt-3 text-[14.5px] font-medium text-ink">{s.price}</p>}
      <div className="mt-auto pt-5">
        <Button variant={active ? "secondary" : "primary"} onClick={onUpgrade}><ArrowUpRight className="h-4 w-4" aria-hidden="true" />Upgrade</Button>
      </div>
    </Card>
  );
}

export function Account() {
  const toast = useToast();
  const [info, setInfo] = useState<AccountInfo | null>(null);
  const [upgrade, setUpgrade] = useState<Service | null>(null);
  useEffect(() => { api<AccountInfo>("/account").then(setInfo).catch((e) => toast(friendly(e), "error")); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!info) return <><PageHeader title="Account" /><Spinner /></>;
  return (
    <>
      <PageHeader title="Account" subtitle="Your domains, your next renewal and the extra services you can add." />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Globe className="h-[18px] w-[18px] text-brand" aria-hidden="true" />Domains</h2>
          <ul className="mt-3 divide-y divide-line">
            {info.domains.map((d) => (
              <li key={d.siteId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <a href={`https://${d.host}`} target="_blank" rel="noopener noreferrer" className="text-[16px] font-medium text-ink underline-offset-4 hover:text-brand hover:underline">{d.host}</a>
                <span className="text-[13.5px] text-muted">{d.siteName}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><CalendarDays className="h-[18px] w-[18px] text-brand" aria-hidden="true" />Next renewal</h2>
          <p className="mt-3 text-[22px] font-semibold leading-tight text-ink">{longDate(info.renewal.date)}</p>
          <p className="mt-1 text-[15px] text-muted">{peso(info.renewal.amountPhp)}</p>
        </Card>
      </div>

      <h2 className="mb-3 mt-9 text-[18px] font-semibold text-ink">Add-on services</h2>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {info.services.map((s) => <ServiceCard key={s.key} s={s} info={info} onUpgrade={() => setUpgrade(s)} />)}
      </div>
      {upgrade && <UpgradeDialog service={upgrade} info={info} onClose={() => setUpgrade(null)} />}
    </>
  );
}
