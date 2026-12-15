import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, CalendarDays, CalendarRange, Sigma, ArrowRight } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth";
import { Card, Pill, Spinner, EmptyState, PageHeader } from "../ui";
import { STATUS_LABEL, STATUS_TONE, HOW_LABEL, projectName, greeting, ago, siteLabel } from "../format";

interface Summary {
  total: number; today: number; month: number; fresh: number;
  bySite: { k: string; n: number }[]; byProject: { k: string | null; n: number }[]; byTrigger: { k: string; n: number }[];
  drafts?: Record<string, number>;
  recent: { id: number; ref: string; first_name: string; project_id: string | null; site_id: string; status: string; submitted_at: string }[];
}

function Stat({ icon, label, value, tone = "" }: { icon: React.ReactNode; label: string; value: number; tone?: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between"><p className="text-[13.5px] font-medium text-muted">{label}</p><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone || "bg-ground text-teal"}`}>{icon}</span></div>
      <p className="mt-3 text-[34px] font-semibold leading-none tracking-tight text-ink">{value.toLocaleString()}</p>
    </Card>
  );
}

function Bars({ rows, label }: { rows: { name: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="py-6 text-center text-[14px] text-muted">No leads yet.</p>;
  return (
    <ul className="space-y-3.5" aria-label={label}>
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[14px]"><span className="truncate font-medium text-ink">{r.name}</span><span className="font-semibold text-ink">{r.n}</span></div>
          <div className="h-2 rounded-full bg-ground"><div className="h-2 rounded-full bg-brand" style={{ width: `${(r.n / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Overview() {
  const { me } = useAuth();
  const [site, setSite] = useState("");
  const [data, setData] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setData(null); setFailed(false);
    api<Summary>(`/summary${site ? `?site=${encodeURIComponent(site)}` : ""}`).then(setData).catch(() => setFailed(true));
  }, [site]);
  if (!me) return null;
  const owner = me.admin.role === "owner";
  const first = me.admin.displayName.split(" ")[0];
  return (
    <>
      <PageHeader title={`${greeting()}, ${first}`}
        subtitle={owner ? "Here's what's happening across your websites." : `Here's what's happening on ${me.sites[0]?.host ?? "your website"}.`}
        actions={owner && me.sites.length > 1 ? (
          <select value={site} onChange={(e) => setSite(e.target.value)} aria-label="Website" className="h-10 rounded-lg border border-line bg-white px-3 text-[14px] font-medium shadow-sm">
            <option value="">All websites</option>
            {me.sites.map((s) => <option key={s.id} value={s.id}>{s.host}</option>)}
          </select>
        ) : undefined} />
      {failed && <Card><EmptyState icon={<Inbox className="h-6 w-6" />} title="We couldn't load your overview" body="Please refresh the page in a moment." /></Card>}
      {!data && !failed && <Spinner />}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat icon={<Inbox className="h-[18px] w-[18px]" />} label="New and waiting" value={data.fresh} tone="bg-emerald-50 text-emerald-700" />
            <Stat icon={<CalendarDays className="h-[18px] w-[18px]" />} label="Today" value={data.today} />
            <Stat icon={<CalendarRange className="h-[18px] w-[18px]" />} label="This month" value={data.month} />
            <Stat icon={<Sigma className="h-[18px] w-[18px]" />} label="All time" value={data.total} />
          </div>
          {data.fresh > 0 && (
            <Link to="/leads?status=new" className="flex items-center justify-between gap-4 rounded-xl bg-teal px-5 py-4 text-white transition hover:bg-teal-dark">
              <span className="text-[15px] font-medium">{data.fresh === 1 ? "1 new inquiry is waiting for you." : `${data.fresh} new inquiries are waiting for you.`}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold">Review them <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
          )}
          {Object.values(data.drafts ?? {}).reduce((a, b) => a + b, 0) > 0 && (
            <Link to="/publish" className="flex items-center justify-between gap-4 rounded-xl border border-leaf/40 bg-leaf/10 px-5 py-4 text-teal-dark transition hover:bg-leaf/20">
              <span className="text-[15px] font-medium">{(() => { const n = Object.values(data.drafts ?? {}).reduce((a, b) => a + b, 0); return n === 1 ? "1 change is saved but not published yet." : `${n} changes are saved but not published yet.`; })()}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold">Review and publish <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
          )}
          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="min-w-0 lg:col-span-3">
              <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-[16px] font-semibold">Latest inquiries</h2><Link to="/leads" className="text-[13.5px] font-semibold text-brand hover:underline">See all</Link></div>
              {data.recent.length === 0
                ? <EmptyState icon={<Inbox className="h-6 w-6" />} title="No inquiries yet" body="When someone shares their details on your website, they'll appear here." />
                : <ul className="divide-y divide-line">{data.recent.map((r) => (
                  <li key={r.id}>
                    <Link to={`/leads?open=${r.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ground/70">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-ink">{r.first_name}</span>
                        <span className="block truncate text-[13px] text-muted">{projectName(r.project_id)}{owner ? ` · ${siteLabel(r.site_id, me.sites)}` : ""} · {ago(r.submitted_at)}</span>
                      </span>
                      <Pill className={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status] ?? r.status}</Pill>
                    </Link>
                  </li>))}</ul>}
            </Card>
            <div className="min-w-0 space-y-6 lg:col-span-2">
              {owner && !site && data.bySite.length > 1 && (
                <Card className="p-5"><h2 className="mb-4 text-[16px] font-semibold">By website</h2><Bars label="Leads by website" rows={data.bySite.map((r) => ({ name: siteLabel(r.k, me.sites), n: r.n }))} /></Card>
              )}
              <Card className="p-5"><h2 className="mb-4 text-[16px] font-semibold">By development</h2><Bars label="Leads by development" rows={data.byProject.map((r) => ({ name: projectName(r.k), n: r.n }))} /></Card>
              <Card className="p-5"><h2 className="mb-4 text-[16px] font-semibold">How people reached out</h2><Bars label="Leads by source" rows={data.byTrigger.map((r) => ({ name: HOW_LABEL[r.k] ?? r.k, n: r.n }))} /></Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
