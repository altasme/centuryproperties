import { useEffect, useState } from "react";
import { LogIn, KeyRound, UserPlus, UserCog, UserMinus, Trash2, Download, History, PenLine } from "lucide-react";
import { api, friendly } from "../api";
import { Button, Card, EmptyState, PageHeader, Spinner, useToast } from "../ui";
import { dateTimeFull, ago } from "../format";

interface Entry { id: number; actor: string; action: string; target: string | null; meta_json: string | null; at: string }

function describe(e: Entry): { icon: React.ReactNode; text: React.ReactNode } {
  let meta: Record<string, unknown> = {};
  try { meta = e.meta_json ? JSON.parse(e.meta_json) : {}; } catch { /* ignore */ }
  const who = <strong className="font-semibold text-ink">{e.actor}</strong>;
  const tgt = <strong className="font-semibold text-ink">{e.target}</strong>;
  const ic = (n: React.ReactNode) => n;
  switch (e.action) {
    case "login": return { icon: ic(<LogIn className="h-4 w-4" />), text: <>{who} signed in</> };
    case "password_changed": return { icon: ic(<KeyRound className="h-4 w-4" />), text: <>{who} changed their password</> };
    case "password_reset": return { icon: ic(<KeyRound className="h-4 w-4" />), text: <>{who} reset the password for {tgt}</> };
    case "admin_created": return { icon: ic(<UserPlus className="h-4 w-4" />), text: <>{who} added {tgt} as a site admin</> };
    case "admin_deleted": return { icon: ic(<UserMinus className="h-4 w-4" />), text: <>{who} deleted the account for {tgt}</> };
    case "lead_deleted": return { icon: ic(<Trash2 className="h-4 w-4" />), text: <>{who} deleted {String(meta.count ?? 1)} lead{meta.count === 1 ? "" : "s"}</> };
    case "admin_updated": {
      const parts: string[] = [];
      if (meta.isActive === false) parts.push("turned the account off");
      if (meta.isActive === true) parts.push("turned the account on");
      if (meta.siteId) parts.push("changed their website");
      if (meta.permissions) parts.push("changed what they can do");
      return { icon: ic(<UserCog className="h-4 w-4" />), text: <>{who} {parts.length ? parts.join(" and ") : "updated"} {parts.length ? "for" : "the account of"} {tgt}</> };
    }
    case "content_edit": {
      const pages = Array.isArray(meta.pages) ? (meta.pages as string[]).join(", ") : "";
      return { icon: ic(<PenLine className="h-4 w-4" />), text: <>{who} edited the text{pages ? <> on <strong className="font-semibold text-ink">{pages}</strong></> : null} for {String(meta.siteName ?? "a website")}</> };
    }
    case "content_publish": {
      const pages = Array.isArray(meta.pages) ? (meta.pages as string[]).join(", ") : "";
      return { icon: ic(<PenLine className="h-4 w-4" />), text: <>{who} published {String(meta.count ?? "")} change{meta.count === 1 ? "" : "s"}{pages ? <> on <strong className="font-semibold text-ink">{pages}</strong></> : null} for {String(meta.siteName ?? "a website")}</> };
    }
    case "content_restore": return { icon: ic(<History className="h-4 w-4" />), text: <>{who} went back to {String(meta.label ?? "an earlier version")} for {String(meta.siteName ?? "a website")}</> };
    case "media_upload": return { icon: ic(<PenLine className="h-4 w-4" />), text: <>{who} uploaded a photo for {String(meta.siteName ?? "a website")}</> };
    case "contacts_edit": return { icon: ic(<PenLine className="h-4 w-4" />), text: <>{who} updated the contact details for {String(meta.siteName ?? "a website")}</> };
    case "content_copy": {
      const pages = Array.isArray(meta.pages) ? (meta.pages as string[]).join(", ") : "";
      return { icon: ic(<PenLine className="h-4 w-4" />), text: <>{who} copied <strong className="font-semibold text-ink">{pages}</strong> from {String(meta.from ?? "another website")} to {String(meta.siteName ?? "a website")}</> };
    }
    case "lead_export": return { icon: ic(<Download className="h-4 w-4" />), text: <>{who} downloaded a spreadsheet with {String(meta.rows ?? 0)} lead{meta.rows === 1 ? "" : "s"}</> };
    default: return { icon: ic(<History className="h-4 w-4" />), text: <>{who} made a change</> };
  }
}

export function Activity() {
  const toast = useToast();
  const [items, setItems] = useState<Entry[] | null>(null);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const load = (p: number) => api<{ entries: Entry[] }>(`/audit?page=${p}`).then((r) => { setItems((cur) => (p === 1 ? r.entries : [...(cur ?? []), ...r.entries])); setMore(r.entries.length === 50); }).catch((e) => toast(friendly(e), "error"));
  useEffect(() => { void load(1); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageHeader title="Activity" subtitle="A record of who signed in and what changed, so you always know what's going on." />
      <Card>
        {!items && <Spinner />}
        {items && items.length === 0 && <EmptyState icon={<History className="h-6 w-6" />} title="Nothing here yet" body="Sign-ins and changes will be listed here." />}
        {items && items.length > 0 && (
          <ul className="divide-y divide-line">
            {items.map((e) => { const d = describe(e); return (
              <li key={e.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ground text-teal" aria-hidden="true">{d.icon}</span>
                <p className="min-w-0 flex-1 text-[14.5px] text-muted">{d.text}</p>
                <time dateTime={e.at} title={dateTimeFull(e.at)} className="shrink-0 text-[13px] text-muted">{ago(e.at)}</time>
              </li>); })}
          </ul>
        )}
        {more && <div className="flex justify-center border-t border-line p-4"><Button variant="secondary" onClick={() => { const n = page + 1; setPage(n); void load(n); }}>Show more</Button></div>}
      </Card>
    </>
  );
}
