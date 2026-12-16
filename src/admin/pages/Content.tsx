import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, RotateCcw, Copy, Check, FileText, Rocket, ChevronDown } from "lucide-react";
import { api, ApiError, friendly, type Site } from "../api";
import { useAuth, can } from "../auth";
import { saveChanges } from "../saveFlow";
import { Button, Card, Modal, PageHeader, Pill, Spinner, inputCls, useToast } from "../ui";
import { SiteSwitch } from "../SiteSwitch";
import { EDITABLE_PAGES, defaultFor, editableField, textProblem, type EditablePage } from "../../content/editable";

interface Loaded { site: Site; live: Record<string, string>; draft: Record<string, string | null> }

export function Content() {
  const { me } = useAuth();
  const toast = useToast();
  const owner = me!.admin.role === "owner";
  const mayPublish = can(me!, "publish");
  const sites = me!.sites;
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [data, setData] = useState<Loaded | null>(null);
  const [pageKey, setPageKey] = useState(EDITABLE_PAGES[0].key);
  const [draft, setDraft] = useState<Record<string, string | null>>({});
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [copying, setCopying] = useState(false);

  const pages = useMemo(() => EDITABLE_PAGES.filter((p) => owner || p.sections.some((s) => !s.ownerOnly)), [owner]);
  const page = pages.find((p) => p.key === pageKey) ?? pages[0];
  const dirtyCount = Object.keys(draft).length;

  const load = useCallback((id: string) => {
    setData(null);
    api<Loaded>(`/content?site=${encodeURIComponent(id)}`)
      .then((r) => setData({ site: r.site, live: r.live, draft: r.draft }))
      .catch((e) => toast(friendly(e), "error"));
  }, [toast]);
  useEffect(() => { if (siteId) load(siteId); }, [siteId, load]);

  const savedDraft = (path: string) => (data && path in data.draft ? data.draft[path] : undefined);
  const original = (path: string) => defaultFor(path) ?? "";
  const savedValue = (path: string): string => {
    const d = savedDraft(path);
    if (d === null) return original(path);
    if (typeof d === "string") return d;
    return data?.live[path] ?? original(path);
  };
  const current = (path: string): string => (path in draft ? (draft[path] ?? original(path)) : savedValue(path));
  const unsaved = (path: string) => path in draft;
  const waiting = (path: string) => savedDraft(path) !== undefined;
  const isCustom = (path: string) => (path in draft ? draft[path] !== null && draft[path] !== original(path) : savedValue(path) !== original(path));

  const edit = (path: string, value: string) => {
    setDraft((d) => { const n = { ...d }; if (value === savedValue(path)) delete n[path]; else n[path] = value; return n; });
    setProblems((p) => { if (!(path in p)) return p; const n = { ...p }; delete n[path]; return n; });
  };
  const restore = (path: string) => {
    setProblems((p) => { const n = { ...p }; delete n[path]; return n; });
    setDraft((d) => {
      const n = { ...d };
      if (savedValue(path) === original(path) && !waiting(path)) delete n[path]; else n[path] = null;
      return n;
    });
  };

  const changeSite = (id: string) => {
    if (dirtyCount && !window.confirm("You have changes that aren't saved. Switch website and discard them?")) return;
    setDraft({}); setProblems({}); setSiteId(id);
  };

  const save = async () => {
    // quick check here so people see notes right away; the server checks again
    const local: Record<string, string> = {};
    for (const [path, v] of Object.entries(draft)) if (v !== null) { const pr = textProblem(path, v); if (pr) local[path] = pr; }
    if (Object.keys(local).length) { setProblems(local); toast("Some of the text needs a change before it can be saved.", "error"); return; }
    setSaving(true);
    try {
      const { loaded: r, published } = await saveChanges(siteId, draft, mayPublish);
      setData({ site: r.site, live: r.live, draft: r.draft });
      setDraft({}); setProblems({});
      toast(published ? `Saved and live on ${data?.site.host ?? "your website"}.` : mayPublish ? "Saved. Nothing new to publish." : "Saved. The main admin will publish it.", "ok");
    } catch (e) {
      if (e instanceof ApiError && e.code === "invalid_text") setProblems((e.data.problems as Record<string, string>) ?? {});
      toast(friendly(e), "error");
    } finally { setSaving(false); }
  };

  const copyPage = async (toId: string) => {
    setCopying(true);
    try {
      await api("/content/copy", { method: "POST", body: { from: siteId, to: toId, page: page.key } });
      const to = sites.find((s) => s.id === toId);
      toast(`Copied. It's waiting to be published on ${to?.host ?? "the other website"}.`, "ok");
      setCopyOpen(false);
    } catch (e) { toast(friendly(e), "error"); } finally { setCopying(false); }
  };

  const pageDirty = (p: EditablePage) => p.sections.some((s) => s.fields.some((f) => f.path in draft));
  const waitingCount = data ? Object.keys(data.draft).length : 0;
  const others = sites.filter((s) => s.id !== siteId);
  const host = data?.site.host;

  return (
    <div className="pb-28">
      <PageHeader
        title="Website text"
        subtitle={mayPublish ? "Change the words on your website, one page at a time. When you save, your changes go live." : "Change the words on your website, one page at a time. When you save, the main admin publishes them."}
        actions={host ? (
          <a href={`https://${host}${page.href}?cp-preview=1`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[14px] font-semibold text-ink shadow-sm hover:bg-ground">
            Preview this page <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : undefined}
      />

      {owner && <SiteSwitch sites={sites} value={siteId} onChange={changeSite} />}
      {waitingCount > 0 && (
        <Link to="/publish" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-leaf/40 bg-leaf/10 px-5 py-3.5 text-teal-dark transition hover:bg-leaf/20">
          <span className="text-[14.5px] font-medium">{waitingCount === 1 ? "1 change is saved but not published yet." : `${waitingCount} changes are saved but not published yet.`}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold"><Rocket className="h-4 w-4" aria-hidden="true" /> Review and publish</span>
        </Link>
      )}
      {!owner && host && <p className="mb-5 text-[14px] text-muted">You're editing <strong className="font-semibold text-ink">{host}</strong>.</p>}

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Pages" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {pages.map((p) => {
            const active = p.key === page.key;
            return (
              <button key={p.key} onClick={() => setPageKey(p.key)} aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition lg:w-full ${active ? "border-teal bg-white shadow-sm" : "border-transparent bg-transparent hover:bg-white"}`}>
                <FileText className={`h-[18px] w-[18px] shrink-0 ${active ? "text-brand" : "text-muted"}`} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-semibold text-ink">{p.title}</span>
                  <span className="hidden text-[12.5px] text-muted lg:block">{p.blurb}</span>
                </span>
                {pageDirty(p) && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-leaf" title="Unsaved changes" />}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-5">
          {!data ? <Card className="p-10"><Spinner /></Card> : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-[26px] leading-tight text-teal">{page.title}</h2>
                  <p className="text-[14px] text-muted">{page.blurb}</p>
                </div>
                {owner && others.length > 0 && (
                  <Button variant="secondary" onClick={() => setCopyOpen(true)} disabled={!!dirtyCount}>
                    <Copy className="h-4 w-4" aria-hidden="true" /> Copy to another website
                  </Button>
                )}
              </div>

              {page.sections.filter((s) => owner || !s.ownerOnly).map((sec, secIndex) => {
                const fields = sec.fields.filter((f) => editableField(f.path));
                if (!fields.length) return null;
                return (
                  <SectionBox key={`${page.key}:${sec.title}`} title={sec.title} ownerOnly={sec.ownerOnly} count={fields.length} unsaved={fields.filter((f) => unsaved(f.path)).length} defaultOpen={secIndex < 2}>
                    <div className="space-y-5">
                      {fields.map((f) => {
                        const id = `f-${f.path}`;
                        const value = current(f.path);
                        const custom = isCustom(f.path);
                        const problem = problems[f.path];
                        return (
                          <div key={f.path}>
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                              <label htmlFor={id} className="text-[14px] font-semibold text-ink">{f.label}</label>
                              <span className="flex items-center gap-3 whitespace-nowrap">
                                {unsaved(f.path) ? <Pill className="bg-leaf/20 text-teal-dark">Not saved yet</Pill> : waiting(f.path) ? <Pill className="bg-amber-100 text-amber-800">Not published yet</Pill> : custom ? <Pill>Edited</Pill> : null}
                                {(custom || unsaved(f.path) || waiting(f.path)) && (
                                  <button type="button" onClick={() => restore(f.path)} className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand hover:underline">
                                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Restore original
                                  </button>
                                )}
                              </span>
                            </div>
                            {f.kind === "line"
                              ? <input id={id} value={value} onChange={(e) => edit(f.path, e.target.value)} aria-invalid={!!problem} aria-describedby={problem ? `${id}-e` : undefined} className={`${inputCls} ${problem ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}`} />
                              : <textarea id={id} value={value} onChange={(e) => edit(f.path, e.target.value)} rows={Math.min(8, Math.max(3, Math.ceil(value.length / 80)))} aria-invalid={!!problem} aria-describedby={problem ? `${id}-e` : undefined}
                                  className={`block w-full resize-y rounded-lg border bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-ink shadow-sm focus:outline-none focus:ring-4 ${problem ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : "border-line focus:border-brand focus:ring-brand/15"}`} />}
                            {problem && <p id={`${id}-e`} role="alert" className="mt-1.5 text-[13.5px] font-medium text-red-700">{problem}</p>}
                            {!problem && f.hint && <p className="mt-1.5 text-[13px] text-muted">{f.hint}</p>}
                            {custom && value !== original(f.path) && <p className="mt-1.5 text-[13px] text-muted"><span className="font-semibold">Original:</span> {original(f.path)}</p>}
                          </div>
                        );
                      })}
                    </div>
                  </SectionBox>
                );
              })}
            </>
          )}
        </div>
      </div>

      {dirtyCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(4,71,63,0.08)] backdrop-blur-0 lg:left-[260px]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <p className="text-[14px] text-ink"><strong className="font-semibold">{dirtyCount}</strong> change{dirtyCount === 1 ? "" : "s"} not saved yet</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => { setDraft({}); setProblems({}); }} disabled={saving}>Discard</Button>
              <Button onClick={save} busy={saving}><Check className="h-4 w-4" aria-hidden="true" /> {mayPublish ? "Save and publish" : "Save changes"}</Button>
            </div>
          </div>
        </div>
      )}

      {copyOpen && (
        <Modal title={`Copy ${page.title}`} onClose={() => setCopyOpen(false)} width="max-w-md"
          footer={<Button variant="secondary" onClick={() => setCopyOpen(false)}>Cancel</Button>}>
          <p className="text-[14.5px] text-ink">
            Make <strong className="font-semibold">{page.title}</strong> on another website read like the published version on <strong className="font-semibold">{host}</strong>. It will be waiting to be published there, and anything already edited on that page will be replaced.
          </p>
          <div className="mt-4 space-y-2">
            {others.map((s) => (
              <Button key={s.id} variant="secondary" className="w-full justify-between" busy={copying} onClick={() => copyPage(s.id)}>
                Copy to {s.host}
              </Button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

/** A section of fields that can be folded away, so long pages stay easy to scan. */
function SectionBox({ title, ownerOnly, count, unsaved, defaultOpen, children }: { title: string; ownerOnly?: boolean; count: number; unsaved: number; defaultOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const shown = open || unsaved > 0;
  return (
    <Card className="overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={shown} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-ground/60 sm:px-6">
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform ${shown ? "rotate-180" : ""}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 text-[16px] font-semibold text-ink">{title}</span>
        {ownerOnly && <Pill>Main admin only</Pill>}
        {unsaved > 0 && <Pill className="bg-leaf/20 text-teal-dark">Not saved yet</Pill>}
        <span className="shrink-0 text-[13px] text-muted">{count} {count === 1 ? "item" : "items"}</span>
      </button>
      {shown && <div className="border-t border-line px-5 pb-6 pt-5 sm:px-6">{children}</div>}
    </Card>
  );
}
