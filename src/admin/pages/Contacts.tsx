import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";
import { api, ApiError, friendly, type Site } from "../api";
import { useAuth } from "../auth";
import { Button, Card, PageHeader, Spinner, inputCls, useToast } from "../ui";
import { SiteSwitch } from "../SiteSwitch";

type Kind = "call" | "viber" | "whatsapp" | "messenger" | "email" | "facebook";
interface Channel { kind: Kind; label?: string; value: string }
interface Person { name: string; role: string; channels: Channel[] }
interface Loaded { site: Site; specialists: Person[]; address: string; hours: string }

const KIND_LABEL: Record<Kind, string> = { call: "Phone call", viber: "Viber", whatsapp: "WhatsApp", messenger: "Messenger", email: "Email", facebook: "Facebook page" };
const PLACEHOLDER: Record<Kind, string> = { call: "+63 917 123 4567", viber: "+63 917 123 4567", whatsapp: "+63 917 123 4567", messenger: "m.me/yourpage", email: "name@example.com", facebook: "facebook.com/yourpage" };

export function Contacts() {
  const { me } = useAuth();
  const toast = useToast();
  const owner = me!.admin.role === "owner";
  const sites = me!.sites;
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [data, setData] = useState<Loaded | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback((id: string) => {
    setData(null);
    api<Loaded>(`/contacts?site=${encodeURIComponent(id)}`).then((r) => {
      setData(r);
      setPeople(r.specialists.length ? r.specialists : [{ name: "", role: "", channels: [{ kind: "call", value: "" }] }]);
      setAddress(r.address); setHours(r.hours); setProblems({}); setDirty(false);
    }).catch((e) => toast(friendly(e), "error"));
  }, [toast]);
  useEffect(() => { if (siteId) load(siteId); }, [siteId, load]);

  const changeSite = (id: string) => {
    if (dirty && !window.confirm("You have changes that aren't saved. Switch website and discard them?")) return;
    setSiteId(id);
  };
  const touch = () => setDirty(true);
  const setPerson = (i: number, patch: Partial<Person>) => { setPeople((p) => p.map((x, k) => (k === i ? { ...x, ...patch } : x))); touch(); };
  const setChannel = (i: number, j: number, patch: Partial<Channel>) => { setPeople((p) => p.map((x, k) => (k === i ? { ...x, channels: x.channels.map((c, m) => (m === j ? { ...c, ...patch } : c)) } : x))); touch(); };

  const save = async () => {
    setSaving(true);
    try {
      const r = await api<Loaded>("/contacts", { method: "PUT", body: { site: siteId, specialists: people, address, hours } });
      setData(r); setPeople(r.specialists); setAddress(r.address); setHours(r.hours); setProblems({}); setDirty(false);
      toast("Saved. Your new details show on the website within a minute.", "ok");
    } catch (e) {
      if (e instanceof ApiError && e.code === "invalid_contacts") setProblems((e.data.problems as Record<string, string>) ?? {});
      toast(friendly(e), "error");
    } finally { setSaving(false); }
  };

  const host = data?.site.host;
  return (
    <div className="pb-28">
      <PageHeader title="Contact details" subtitle="Who visitors can reach, and how. These show in the contact page, the footer, the chat button and the quote pop-up. Changes go live within a minute." />
      {owner && <SiteSwitch sites={sites} value={siteId} onChange={changeSite} />}
      {!owner && host && <p className="mb-5 text-[14px] text-muted">You're editing <strong className="font-semibold text-ink">{host}</strong>.</p>}
      {!data ? <Card className="p-10"><Spinner /></Card> : (
        <div className="max-w-3xl space-y-5">
          {people.map((p, i) => (
            <Card key={i} className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-semibold text-ink">{people.length > 1 ? `Person ${i + 1}` : "Who people will reach"}</h2>
                {people.length > 1 && (
                  <button type="button" onClick={() => { setPeople((x) => x.filter((_, k) => k !== i)); touch(); }} className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-red-700 hover:underline">
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[14px] font-semibold text-ink" htmlFor={`n${i}`}>Name</label>
                  <input id={`n${i}`} value={p.name} onChange={(e) => setPerson(i, { name: e.target.value })} className={`${inputCls} ${problems[`s${i}.name`] ? "border-red-500" : ""}`} maxLength={80} />
                  {problems[`s${i}.name`] && <p role="alert" className="mt-1.5 text-[13.5px] font-medium text-red-700">{problems[`s${i}.name`]}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-[14px] font-semibold text-ink" htmlFor={`r${i}`}>Role <span className="font-normal text-muted">(optional)</span></label>
                  <input id={`r${i}`} value={p.role} onChange={(e) => setPerson(i, { role: e.target.value })} className={inputCls} maxLength={80} placeholder="For example: Sales Specialist" />
                </div>
              </div>
              <h3 className="mb-2 mt-6 text-[14px] font-semibold text-ink">Ways to reach them</h3>
              <div className="space-y-3">
                {p.channels.map((c, j) => {
                  const err = problems[`s${i}.c${j}`];
                  return (
                    <div key={j}>
                      <div className="flex flex-wrap items-center gap-2">
                        <select aria-label="How" value={c.kind} onChange={(e) => setChannel(i, j, { kind: e.target.value as Kind })} className={`${inputCls} w-44 shrink-0`}>
                          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
                        </select>
                        <input aria-label={`${KIND_LABEL[c.kind]} details`} value={c.value} onChange={(e) => setChannel(i, j, { value: e.target.value })} placeholder={PLACEHOLDER[c.kind]} className={`${inputCls} min-w-0 flex-1 basis-48 ${err ? "border-red-500" : ""}`} />
                        <button type="button" aria-label="Remove this way to reach them" onClick={() => { setPeople((x) => x.map((pp, k) => (k === i ? { ...pp, channels: pp.channels.filter((_, m) => m !== j) } : pp))); touch(); }} className="rounded-lg p-2.5 text-muted hover:bg-ground hover:text-red-700">
                          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                        </button>
                      </div>
                      {err && <p role="alert" className="mt-1.5 text-[13.5px] font-medium text-red-700">{err}</p>}
                    </div>
                  );
                })}
                {p.channels.length < 8 && (
                  <button type="button" onClick={() => { setPeople((x) => x.map((pp, k) => (k === i ? { ...pp, channels: [...pp.channels, { kind: "call", value: "" }] } : pp))); touch(); }} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Add another way
                  </button>
                )}
              </div>
            </Card>
          ))}
          {people.length < 6 && (
            <Button variant="secondary" onClick={() => { setPeople((x) => [...x, { name: "", role: "", channels: [{ kind: "call", value: "" }] }]); touch(); }}><Plus className="h-4 w-4" aria-hidden="true" /> Add another person</Button>
          )}
          <Card className="p-5 sm:p-6">
            <h2 className="mb-4 text-[16px] font-semibold text-ink">Office <span className="text-[14px] font-normal text-muted">(optional)</span></h2>
            <div className="space-y-4">
              <div><label className="mb-1.5 block text-[14px] font-semibold text-ink" htmlFor="addr">Address</label><input id="addr" value={address} onChange={(e) => { setAddress(e.target.value); touch(); }} className={inputCls} maxLength={200} /></div>
              <div><label className="mb-1.5 block text-[14px] font-semibold text-ink" htmlFor="hrs">Opening hours</label><input id="hrs" value={hours} onChange={(e) => { setHours(e.target.value); touch(); }} className={inputCls} maxLength={120} placeholder="For example: Monday to Saturday, 9 AM to 6 PM" /></div>
            </div>
          </Card>
        </div>
      )}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(4,71,63,0.08)] lg:left-[260px]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <p className="text-[14px] text-ink">You have changes that aren't saved yet.</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => load(siteId)} disabled={saving}>Discard</Button>
              <Button onClick={save} busy={saving}><Check className="h-4 w-4" aria-hidden="true" /> Save changes</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
