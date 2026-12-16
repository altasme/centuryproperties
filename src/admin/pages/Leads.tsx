import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Download, Phone, Mail, MessageCircle, Inbox, ChevronLeft, ChevronRight, Repeat, X, Trash2 } from "lucide-react";
import { api, friendly } from "../api";
import { useAuth, can } from "../auth";
import { Button, Card, Drawer, EmptyState, Modal, PageHeader, Pill, Spinner, inputCls, useToast, Avatar } from "../ui";
import { STATUS_LABEL, STATUS_TONE, HOW_LABEL, PROJECT_LABEL, projectName, homeName, phone, dateTime, dateTimeFull, ago, siteLabel } from "../format";

interface LeadRow {
  id: number; ref: string; first_name: string; mobile_e164: string; mobile_raw: string; email: string | null; project_id: string | null; component_id: string | null;
  site_id: string; trigger: string; status: string; submitted_at: string; possible_duplicate_of: string | null; opened_at: string | null;
}
/** A lead nobody has opened yet. These are the ones the counter in the menu is counting. */
const isNew = (l: { status: string; opened_at: string | null }) => l.status === "new" && !l.opened_at;
interface LeadList { total: number; page: number; pageSize: number; waiting: number; leads: LeadRow[] }
interface LeadDetail {
  lead: LeadRow & Record<string, string | number | null>;
  history: { from_status: string | null; to_status: string; changed_by: string; changed_at: string }[];
  duplicate: { id: number; ref: string } | null;
  alert: { ok: number; recipients: string; detail: string | null; at: string } | null;
}

const ALERT_PROBLEM: Record<string, string> = {
  no_api_key: "Email alerts aren't switched on yet.",
  no_recipients: "No support email is set for this website. Add one under Contact details.",
  domain_not_verified: "The sending address isn't verified yet, so the email couldn't go out.",
  test_mode_only: "Email sending is still in test mode and can only reach one address.",
  key_rejected: "The email service didn't accept our key.",
};
const alertText = (a: NonNullable<LeadDetail["alert"]>): string => a.ok ? `Sent to ${a.recipients}` : (ALERT_PROBLEM[a.detail ?? ""] ?? "The email couldn't be sent right now.");

const path = (u: unknown) => { try { return u ? new URL(String(u)).pathname : ""; } catch { return String(u ?? ""); } };
const host = (u: unknown) => { try { return u ? new URL(String(u)).hostname.replace(/^www\./, "") : ""; } catch { return ""; } };

export function Leads() {
  const { me } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<LeadList | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState(params.get("q") ?? "");
  const [tick, setTick] = useState(0); // bumped to reload the list after a change
  const [picked, setPicked] = useState<number[]>([]);
  const [removing, setRemoving] = useState<{ ids: number[] } | null>(null);
  const toast = useToast();
  const qs = params.toString();
  const open = params.get("open");

  const set = useCallback((patch: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (v) p.set(k, v); else p.delete(k); }
    if (!("page" in patch) && !("open" in patch)) p.delete("page");
    setParams(p, { replace: true });
  }, [params, setParams]);

  useEffect(() => {
    const p = new URLSearchParams(qs); p.delete("open");
    setFailed(false);
    api<LeadList>(`/leads?${p.toString()}`).then(setData).catch(() => setFailed(true));
    setPicked([]);
  }, [qs.replace(/(^|&)open=\d+/, ""), tick]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = window.setTimeout(() => { if ((params.get("q") ?? "") !== text.trim()) set({ q: text.trim() || null }); }, 350); return () => window.clearTimeout(t); }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!me) return null;
  const owner = me.admin.role === "owner";
  const page = data?.page ?? 1;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const filtered = ["q", "status", "project", "site", "from", "to", "unopened"].some((k) => params.get(k));
  const onlyNew = params.get("unopened") === "1";
  const exportUrl = (() => { const p = new URLSearchParams(qs); p.delete("open"); p.delete("page"); return `/api/admin/leads.csv?${p.toString()}`; })();
  const sel = "h-10 rounded-lg border border-line bg-white px-3 text-[14px] font-medium text-ink shadow-sm";
  const pageIds = data?.leads.map((l) => l.id) ?? [];
  const allPicked = pageIds.length > 0 && pageIds.every((id) => picked.includes(id));
  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const box = "h-[18px] w-[18px] cursor-pointer rounded border-line accent-[var(--green)]";

  return (
    <>
      <PageHeader title="Leads" subtitle="Everyone who has shared their details, newest first."
        actions={can(me, "leads.export") && <a href={exportUrl} onClick={() => toast("Your spreadsheet is on its way.")} className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-[14px] font-semibold text-ink shadow-sm ring-1 ring-inset ring-line hover:bg-ground"><Download className="h-4 w-4" aria-hidden="true" />Download spreadsheet</a>} />
      <Card>
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line p-4">
          <div className="flex basis-full flex-wrap items-center gap-2">
            <button type="button" onClick={() => set({ unopened: onlyNew ? null : "1" })} aria-pressed={onlyNew}
              className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold ring-1 ring-inset transition ${onlyNew ? "bg-teal text-white ring-teal" : "bg-white text-ink ring-line hover:bg-ground"}`}>
              <span className={`h-2 w-2 rounded-full ${onlyNew ? "bg-leaf" : "bg-leaf"}`} aria-hidden="true" />
              {onlyNew ? "Showing new leads only" : "Show new leads only"}
              {data && data.waiting > 0 && <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${onlyNew ? "bg-white/20 text-white" : "bg-leaf text-teal-dark"}`}>{data.waiting}</span>}
            </button>
            {data && data.waiting > 0 && !onlyNew && <span className="text-[13px] text-muted">Open a new lead to mark it as seen.</span>}
          </div>
          <div className="relative basis-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search by name, phone, email or reference" aria-label="Search leads" className={`${inputCls} h-10 pl-10`} />
          </div>
          {owner && <select aria-label="Website" value={params.get("site") ?? ""} onChange={(e) => set({ site: e.target.value || null })} className={sel}><option value="">All websites</option>{me.sites.map((s) => <option key={s.id} value={s.id}>{s.host}</option>)}</select>}
          <select aria-label="Development" value={params.get("project") ?? ""} onChange={(e) => set({ project: e.target.value || null })} className={sel}>
            <option value="">All developments</option>{Object.entries(PROJECT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<option value="none">Not sure yet</option>
          </select>
          <select aria-label="Status" value={params.get("status") ?? ""} onChange={(e) => set({ status: e.target.value || null })} className={sel}>
            <option value="">Any status</option>{me.statuses.map((s) => <option key={s} value={s}>{STATUS_LABEL[s] ?? s}</option>)}
          </select>
          <label className="flex items-center gap-2 text-[13px] text-muted">From<input type="date" value={params.get("from") ?? ""} onChange={(e) => set({ from: e.target.value || null })} className={`${sel} font-normal`} /></label>
          <label className="flex items-center gap-2 text-[13px] text-muted">To<input type="date" value={params.get("to") ?? ""} onChange={(e) => set({ to: e.target.value || null })} className={`${sel} font-normal`} /></label>
          {filtered && <button onClick={() => { setText(""); setParams({}, { replace: true }); }} className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-brand hover:underline"><X className="h-4 w-4" aria-hidden="true" />Clear</button>}
        </div>

        {owner && picked.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ground/70 px-5 py-3" role="status">
            <p className="text-[14px] text-ink"><strong className="font-semibold">{picked.length}</strong> selected</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setPicked([])}>Clear</Button>
              <Button variant="danger" onClick={() => setRemoving({ ids: picked })}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete selected</Button>
            </div>
          </div>
        )}
        {failed && <EmptyState icon={<Inbox className="h-6 w-6" />} title="We couldn't load your leads" body="Please try again in a moment." action={<Button variant="secondary" onClick={() => set({})}>Try again</Button>} />}
        {!data && !failed && <Spinner />}
        {data && data.leads.length === 0 && <EmptyState icon={<Inbox className="h-6 w-6" />} title={filtered ? "No leads match your search" : "No leads yet"} body={filtered ? "Try a different search or clear the filters." : "When someone shares their details on your website, they'll show up here."} />}
        {data && data.leads.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[14px]">
                <thead><tr className="border-b border-line bg-ground/60 text-[12.5px] font-semibold text-muted">
                  {owner && <th className="w-12 py-3 pl-5"><input type="checkbox" className={box} checked={allPicked} onChange={() => setPicked(allPicked ? [] : pageIds)} aria-label="Select all leads on this page" /></th>}
                  <th className="px-5 py-3">Name</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Interested in</th>
                  {owner && <th className="px-3 py-3">Website</th>}<th className="px-3 py-3">Received</th><th className="px-5 py-3">Status</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {data.leads.map((l) => (
                    <tr key={l.id} onClick={() => set({ open: String(l.id) })} className={`cursor-pointer transition hover:bg-ground/70 ${picked.includes(l.id) ? "bg-leaf/10" : isNew(l) ? "bg-leaf/[0.07]" : ""}`}>
                      {owner && <td className="w-12 py-3.5 pl-5" onClick={(e) => e.stopPropagation()}><input type="checkbox" className={box} checked={picked.includes(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.first_name}`} /></td>}
                      <td className="px-5 py-3.5">
                        <button onClick={(e) => { e.stopPropagation(); set({ open: String(l.id) }); }} className="flex items-center gap-3 text-left">
                          <Avatar name={l.first_name} size={34} />
                          <span><span className="flex items-center gap-2"><span className={`block text-ink ${isNew(l) ? "font-bold" : "font-semibold"}`}>{l.first_name}</span>{isNew(l) && <NewTag />}</span>
                            <span className="block text-[12.5px] text-muted">{l.email || l.ref}</span></span>
                        </button>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap text-ink">{phone(l.mobile_e164, l.mobile_raw)}{l.possible_duplicate_of && <Pill className="ml-2 bg-amber-50 text-amber-800 ring-amber-200">Repeat</Pill>}</td>
                      <td className="px-3 py-3.5"><span className="block text-ink">{projectName(l.project_id)}</span>{l.component_id && <span className="block text-[12.5px] text-muted">{homeName(l.component_id)}</span>}</td>
                      {owner && <td className="px-3 py-3.5 text-[13px] text-muted">{siteLabel(l.site_id, me.sites)}</td>}
                      <td className="px-3 py-3.5 whitespace-nowrap"><span className="block text-ink">{dateTime(l.submitted_at)}</span><span className="block text-[12.5px] text-muted">{ago(l.submitted_at)}</span></td>
                      <td className="px-5 py-3.5"><Pill className={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status] ?? l.status}</Pill></td>
                    </tr>))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-line md:hidden">
              {data.leads.map((l) => (
                <li key={l.id} className={`flex items-center ${picked.includes(l.id) ? "bg-leaf/10" : isNew(l) ? "bg-leaf/[0.07]" : ""}`}>
                  {owner && <input type="checkbox" className={`${box} ml-4 shrink-0`} checked={picked.includes(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.first_name}`} />}
                  <button onClick={() => set({ open: String(l.id) })} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4 text-left">
                  <Avatar name={l.first_name} size={40} />
                  <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className={`block truncate text-ink ${isNew(l) ? "font-bold" : "font-semibold"}`}>{l.first_name}</span>{isNew(l) && <NewTag />}</span>
                    <span className="block truncate text-[13px] text-muted">{phone(l.mobile_e164, l.mobile_raw)}</span>
                    <span className="block truncate text-[13px] text-muted">{projectName(l.project_id)} · {ago(l.submitted_at)}</span></span>
                  <Pill className={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status] ?? l.status}</Pill>
                </button></li>))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-[13.5px] text-muted">
              <span>Showing {(page - 1) * data.pageSize + 1} to {Math.min(page * data.pageSize, data.total)} of {data.total}</span>
              <span className="flex items-center gap-1.5">
                <Button variant="secondary" className="h-9 px-3" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
                <span className="px-2 font-medium text-ink">Page {page} of {pages}</span>
                <Button variant="secondary" className="h-9 px-3" disabled={page >= pages} onClick={() => set({ page: String(page + 1) })} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
              </span>
            </div>
          </>
        )}
      </Card>
      {open && <LeadDrawer id={Number(open)} onClose={() => set({ open: null })} onSwitch={(id) => set({ open: String(id) })} onChanged={() => setTick((t) => t + 1)}
        onDelete={(id) => setRemoving({ ids: [id] })} />}
      {removing && <DeleteLeads ids={removing.ids} onClose={() => setRemoving(null)}
        onDone={(n) => { setRemoving(null); if (removing.ids.includes(Number(open))) set({ open: null }); setPicked([]); setTick((t) => t + 1); window.dispatchEvent(new Event("cp-leads-changed")); toast(n === 1 ? "The lead was deleted." : `${n} leads were deleted.`); }} />}
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  if (!children) return null;
  return <div className="flex gap-4 py-2 text-[14px]"><dt className="w-36 shrink-0 text-muted">{label}</dt><dd className="min-w-0 break-words text-ink">{children}</dd></div>;
}

function LeadDrawer({ id, onClose, onSwitch, onChanged, onDelete }: { id: number; onClose: () => void; onSwitch: (id: number) => void; onChanged: () => void; onDelete: (id: number) => void }) {
  const { me } = useAuth();
  const toast = useToast();
  const [d, setD] = useState<LeadDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setD(null); setFailed(false);
    api<LeadDetail>(`/leads/${id}`).then((r) => { setD(r); setNotes(String(r.lead.admin_notes ?? "")); window.dispatchEvent(new Event("cp-leads-changed")); onChanged(); }).catch(() => setFailed(true));
  }, [id]);
  if (!me) return null;
  const canEdit = can(me, "leads.edit");
  const owner = me.admin.role === "owner";

  async function save(body: { status?: string; adminNotes?: string }, done: string) {
    setBusy(true);
    try { const r = await api<LeadDetail>(`/leads/${id}`, { method: "PATCH", body }); setD(r); setNotes(String(r.lead.admin_notes ?? "")); toast(done); window.dispatchEvent(new Event("cp-leads-changed")); onChanged(); }
    catch (e) { toast(friendly(e), "error"); }
    finally { setBusy(false); }
  }
  const l = d?.lead;
  const digits = l ? String(l.mobile_e164).replace(/\D/g, "") : "";
  const act = "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-ink shadow-sm ring-1 ring-inset ring-line hover:bg-ground";

  return (
    <Drawer title={l ? l.first_name : "Lead"} subtitle={l ? <>Received {dateTimeFull(String(l.submitted_at))} · {l.ref}</> : undefined} onClose={onClose}>
      {failed && <EmptyState icon={<Inbox className="h-6 w-6" />} title="We couldn't open this lead" body="It may have been removed, or you may not have access to it." />}
      {!d && !failed && <Spinner />}
      {l && d && (
        <div className="space-y-7 px-6 py-6">
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${l.mobile_e164}`} className={act}><Phone className="h-4 w-4" aria-hidden="true" />Call</a>
            <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className={act}><MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp</a>
            <a href={`viber://chat?number=%2B${digits}`} className={act}><MessageCircle className="h-4 w-4" aria-hidden="true" />Viber</a>
            {l.email && <a href={`mailto:${l.email}`} className={act}><Mail className="h-4 w-4" aria-hidden="true" />Email</a>}
          </div>

          {d.lead.possible_duplicate_of && (
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-[14px] text-amber-900 ring-1 ring-inset ring-amber-200">
              <Repeat className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>This number has shared their details before.{d.duplicate && <> See the earlier lead <button onClick={() => onSwitch(d.duplicate!.id)} className="font-semibold underline underline-offset-2">{d.duplicate.ref}</button>.</>}</p>
            </div>
          )}

          <section>
            <h3 className="mb-3 text-[13px] font-semibold text-muted">Status</h3>
            <div className="flex flex-wrap gap-2">
              {me.statuses.map((s) => (
                <button key={s} disabled={!canEdit || busy} onClick={() => s !== l.status && void save({ status: s }, `Marked as ${STATUS_LABEL[s]}.`)}
                  className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold ring-1 ring-inset transition ${s === l.status ? `${STATUS_TONE[s]} ring-2` : "bg-white text-muted ring-line hover:bg-ground"} disabled:cursor-not-allowed`}>
                  {STATUS_LABEL[s]}
                </button>))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-[13px] font-semibold text-muted">Notes</h3>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} readOnly={!canEdit} rows={4} maxLength={2000} placeholder={canEdit ? "Add a note for yourself or your team" : "No notes"}
              className="block w-full rounded-lg border border-line bg-white px-3.5 py-3 text-[14.5px] shadow-sm placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15" />
            {canEdit && <div className="mt-2 flex justify-end"><Button variant="secondary" busy={busy} disabled={notes === String(l.admin_notes ?? "")} onClick={() => void save({ adminNotes: notes }, "Note saved.")}>Save note</Button></div>}
          </section>

          <section>
            <h3 className="mb-1 text-[13px] font-semibold text-muted">Contact</h3>
            <dl className="divide-y divide-line">
              <Row label="Phone">{phone(String(l.mobile_e164), String(l.mobile_raw))}</Row>
              <Row label="Email">{l.email}</Row>
            </dl>
          </section>
          <section>
            <h3 className="mb-1 text-[13px] font-semibold text-muted">Interested in</h3>
            <dl className="divide-y divide-line">
              <Row label="Development">{projectName(l.project_id)}</Row>
              <Row label="Home">{homeName(l.component_id)}</Row>
            </dl>
          </section>
          <section>
            <h3 className="mb-1 text-[13px] font-semibold text-muted">Where they came from</h3>
            <dl className="divide-y divide-line">
              {owner && <Row label="Website">{siteLabel(l.site_id, me.sites)}</Row>}
              <Row label="How they reached out">{HOW_LABEL[l.trigger] ?? l.trigger}</Row>
              <Row label="First page they saw">{path(l.landing_page)}</Row>
              <Row label="Page they sent it from">{path(l.submit_page)}</Row>
              <Row label="Arrived from">{host(l.referrer_url) || "Direct visit"}</Row>
              <Row label="Campaign">{[l.utm_source, l.utm_medium, l.utm_campaign].filter(Boolean).join(" / ")}</Row>
              <Row label="Ad click">{l.gclid ? "Google ad" : l.fbclid ? "Facebook ad" : ""}</Row>
              <Row label="Email alert to your team">{d.alert ? alertText(d.alert) : "Not sent for this lead"}</Row>
            </dl>
          </section>
          <section>
            <h3 className="mb-3 text-[13px] font-semibold text-muted">History</h3>
            <ol className="space-y-3 border-l-2 border-line pl-4">
              {d.history.map((h, i) => (
                <li key={i} className="relative text-[14px]"><span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-white" aria-hidden="true" />
                  <span className="font-semibold text-ink">{h.from_status ? `${STATUS_LABEL[h.from_status] ?? h.from_status} to ${STATUS_LABEL[h.to_status] ?? h.to_status}` : "Received"}</span>
                  <span className="block text-[13px] text-muted">{dateTimeFull(h.changed_at)}{h.changed_by !== "system" ? ` · ${h.changed_by}` : ""}</span></li>))}
            </ol>
          </section>
          {owner && (
            <section className="rounded-xl border border-red-200 bg-red-50/40 p-4">
              <h3 className="text-[14.5px] font-semibold text-ink">Delete this lead</h3>
              <p className="mt-1 text-[13px] text-muted">Removes their details, notes and history for good. Only the main admin can do this.</p>
              <Button variant="danger" className="mt-3" onClick={() => onDelete(id)}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete lead</Button>
            </section>
          )}
        </div>
      )}
    </Drawer>
  );
}

/** Asks the main admin to type "delete" before anything is removed for good. */
function DeleteLeads({ ids, onClose, onDone }: { ids: number[]; onClose: () => void; onDone: (n: number) => void }) {
  const toast = useToast();
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const many = ids.length > 1;
  async function go() {
    setBusy(true);
    try { const r = await api<{ deleted: number }>("/leads/delete", { method: "POST", body: { ids } }); onDone(r.deleted); }
    catch (e) { toast(friendly(e), "error"); setBusy(false); }
  }
  return (
    <Modal title={many ? `Delete ${ids.length} leads?` : "Delete this lead?"} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>Keep {many ? "them" : "it"}</Button>
        <Button variant="danger" busy={busy} disabled={word.trim().toLowerCase() !== "delete"} onClick={() => void go()}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete {many ? "leads" : "lead"}</Button></>}>
      <div className="space-y-4 text-[15px] text-ink">
        <p>Their details, notes and history will be removed for good. This can't be undone.</p>
        <p className="rounded-lg bg-ground px-4 py-3 text-[14px] text-muted">If you may need {many ? "these" : "this one"} later, download a spreadsheet from the Leads page first.</p>
        <div>
          <label htmlFor="del-word" className="mb-1.5 block text-[14px] font-semibold">Type <span className="rounded bg-ground px-1.5 py-0.5 font-mono text-[13px]">delete</span> to confirm</label>
          <input id="del-word" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} className={inputCls} />
        </div>
      </div>
    </Modal>
  );
}

/** The small green tag on leads nobody has opened yet. */
function NewTag() {
  return <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-leaf px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wide text-teal-dark"><span className="h-1.5 w-1.5 rounded-full bg-teal-dark" aria-hidden="true" />New</span>;
}
