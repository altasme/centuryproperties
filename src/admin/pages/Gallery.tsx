import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowLeftToLine, ArrowRight, Check, ExternalLink, Plus, RotateCcw, Rocket, Upload, X } from "lucide-react";
import { api, ApiError, friendly, type Site } from "../api";
import { useAuth, can } from "../auth";
import { Button, Card, Modal, PageHeader, Pill, Spinner, inputCls, useToast } from "../ui";
import { SiteSwitch } from "../SiteSwitch";
import { EDITABLE_IMAGES, GALLERY_MAX, GALLERY_TYPES, defaultFor, galleryPath, parseGallery } from "../../content/editable";
import { content } from "../../content/seed";
import { mediaBase } from "../../content/mediaUrl";
import builtIn from "../../content/media.generated.json";
import { GALLERY_RECOMMENDED, MAX_PHOTO_MB, galleryFit, prepareImage, prepareMessage, uploadPrepared, type Prepared } from "../imageTools";

interface Loaded { site: Site; live: Record<string, string>; draft: Record<string, string | null> }
interface Uploaded { id: string; alt: string; category: string | null }
interface Info { id: string; alt: string; category: string | null }

const TYPE_LABEL = content.project.galleryFilters as Record<string, string>;
const typeLabel = (c: string | null) => (c && TYPE_LABEL[c]) || "Not sorted";
const thumb = (id: string) => `${mediaBase(id)}/${id}-480.webp`;
const BUILT_IN = new Map((builtIn as { id: string; project: string; category: string; alt: string }[]).map((m) => [m.id, m]));
const ORDER = [...GALLERY_TYPES] as string[];

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function AddModal({ site, slug, name, current, uploaded, onClose, onAdd }: {
  site: string; slug: string; name: string; current: string[]; uploaded: Uploaded[];
  onClose: () => void; onAdd: (ids: string[], uploadedNow?: Uploaded) => Promise<void>;
}) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"existing" | "upload">("existing");
  const [picked, setPicked] = useState<string[]>([]);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [alt, setAlt] = useState("");
  const [type, setType] = useState<string>("exterior_render");
  const [busy, setBusy] = useState(false);

  const room = GALLERY_MAX - current.length;
  const original = useMemo(() => (builtIn as { id: string; project: string; category: string; alt: string }[])
    .filter((m) => m.project === slug && ORDER.includes(m.category) && !current.includes(m.id))
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category)), [slug, current]);
  const mine = uploaded.filter((u) => !current.includes(u.id));

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < room ? [...p, id] : p));
  const choose = async (file: File | undefined) => {
    if (!file) return;
    try { setPrepared(await prepareImage(file)); } catch (e) { toast(prepareMessage(e), "error"); }
  };
  const addPicked = async () => { setBusy(true); try { await onAdd(picked); } catch (e) { toast(friendly(e), "error"); setBusy(false); } };
  const addNew = async () => {
    if (!prepared) return;
    if (!alt.trim()) { toast("Please describe the photo in a few words first.", "error"); return; }
    setBusy(true);
    try {
      const { id } = await uploadPrepared(site, alt.trim(), prepared, type);
      await onAdd([id], { id, alt: alt.trim(), category: type });
    } catch (e) { toast(e instanceof ApiError ? friendly(e) : "That didn't work. Please try again.", "error"); setBusy(false); }
  };

  const tab = (m: "existing" | "upload", label: string) => (
    <button type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
      className={`h-10 flex-1 rounded-lg px-3 text-[14px] font-semibold transition ${mode === m ? "bg-white text-teal shadow-sm" : "text-muted hover:text-ink"}`}>{label}</button>
  );
  const tile = (id: string, alt: string, category: string | null) => {
    const on = picked.includes(id);
    return (
      <button key={id} type="button" onClick={() => toggle(id)} aria-pressed={on} disabled={busy}
        className={`group relative overflow-hidden rounded-lg border bg-ground text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 ${on ? "border-brand ring-2 ring-brand" : "border-line hover:border-brand"}`}>
        <img src={thumb(id)} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <span className="block truncate px-2 py-1.5 text-[12px] font-medium text-muted">{typeLabel(category)}</span>
        {on && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand text-white"><Check className="h-4 w-4" aria-hidden="true" /></span>}
      </button>
    );
  };

  return (
    <Modal title={`Add photos to the ${name} gallery`} onClose={onClose} width="max-w-3xl"
      footer={mode === "existing"
        ? <><Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button><Button onClick={addPicked} busy={busy} disabled={!picked.length}>{picked.length > 1 ? `Add ${picked.length} photos` : "Add photo"}</Button></>
        : <><Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button><Button onClick={addNew} busy={busy} disabled={!prepared}>Upload and add</Button></>}>
      <div className="space-y-5">
        <div className="flex gap-1 rounded-xl bg-ground p-1" role="group" aria-label="Where to get the photo">
          {tab("existing", "Choose from photos we have")}{tab("upload", "Upload a new photo")}
        </div>
        {room <= 0 && <p className="rounded-lg bg-amber-50 px-4 py-3 text-[14px] text-amber-900">This gallery is full. Remove a photo to make room for another.</p>}
        {mode === "upload" && (
          <div className="rounded-xl border border-line bg-ground px-4 py-3.5">
            <h3 className="text-[14px] font-semibold text-ink">Best results</h3>
            <ul className="mt-1.5 space-y-1 text-[13.5px] text-muted">
              <li><strong className="font-semibold text-ink">Size:</strong> {GALLERY_RECOMMENDED.width} by {GALLERY_RECOMMENDED.height} pixels (at least {GALLERY_RECOMMENDED.minWidth} pixels across)</li>
              <li><strong className="font-semibold text-ink">Shape:</strong> landscape, {GALLERY_RECOMMENDED.shape} (three wide to two tall)</li>
              <li><strong className="font-semibold text-ink">File:</strong> JPG, PNG or WebP, up to {MAX_PHOTO_MB} MB</li>
            </ul>
            <p className="mt-2 text-[13px] text-muted">Other shapes still work and show in full. Photos that match sit most neatly beside the others.</p>
          </div>
        )}
        {mode === "existing" ? (
          <div className="space-y-6">
            {original.length > 0 && (
              <div>
                <h3 className="mb-2 text-[14px] font-semibold text-ink">Photos from the original set</h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">{original.map((m) => tile(m.id, m.alt, m.category))}</div>
              </div>
            )}
            {mine.length > 0 && (
              <div>
                <h3 className="mb-2 text-[14px] font-semibold text-ink">Photos you uploaded</h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">{mine.map((u) => tile(u.id, u.alt, u.category))}</div>
              </div>
            )}
            {!original.length && !mine.length && <p className="text-[14.5px] text-muted">Every photo we have is already in this gallery. Use "Upload a new photo" to add your own.</p>}
          </div>
        ) : (
          <div className="space-y-4">
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => void choose(e.target.files?.[0])} />
            {!prepared ? (
              <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void choose(e.dataTransfer.files?.[0]); }}
                className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line bg-ground px-6 py-10 text-center transition hover:border-brand hover:bg-white">
                <Upload className="h-6 w-6 text-brand" aria-hidden="true" />
                <span className="text-[15px] font-semibold text-ink">Choose a photo from your computer</span>
                <span className="text-[13px] text-muted">JPG, PNG or WebP, up to {MAX_PHOTO_MB} MB.</span>
              </button>
            ) : (
              <div className="space-y-4">
                <img src={prepared.previewUrl} alt="Your chosen photo" className="max-h-64 w-full rounded-xl border border-line object-cover" />
                <div className="flex items-center justify-between text-[13px] text-muted">
                  <span>{prepared.width} by {prepared.height} pixels</span>
                  <button type="button" onClick={() => setPrepared(null)} className="font-semibold text-brand hover:underline">Choose a different photo</button>
                </div>
                {(() => {
                  const fit = galleryFit(prepared.width, prepared.height);
                  return (
                    <div role="status" className={`rounded-lg px-4 py-3 text-[13.5px] ${fit.good ? "bg-leaf/10 text-teal-dark" : "bg-amber-50 text-amber-900"}`}>
                      {fit.notes.map((n) => <p key={n}>{n}</p>)}
                    </div>
                  );
                })()}
                <div>
                  <label htmlFor="g-alt" className="mb-1.5 block text-[14px] font-semibold text-ink">What does the photo show?</label>
                  <input id="g-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} className={inputCls} placeholder="For example: Pool and clubhouse at dusk" />
                  <p className="mt-1.5 text-[13px] text-muted">A few words, for people who can't see the photo. Search engines read it too.</p>
                </div>
                <div>
                  <label htmlFor="g-type" className="mb-1.5 block text-[14px] font-semibold text-ink">What kind of photo is it?</label>
                  <select id="g-type" value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
                    {ORDER.map((c) => <option key={c} value={c}>{typeLabel(c)}</option>)}
                  </select>
                  <p className="mt-1.5 text-[13px] text-muted">Visitors can filter the gallery by this.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function Gallery() {
  const { me } = useAuth();
  const toast = useToast();
  const owner = me!.admin.role === "owner";
  const mayPublish = can(me!, "publish");
  const sites = me!.sites;
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [data, setData] = useState<Loaded | null>(null);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<Uploaded[]>([]);
  const [adding, setAdding] = useState<{ slug: string; name: string } | null>(null);
  const [drag, setDrag] = useState<{ slug: string; from: number } | null>(null);

  const load = useCallback((id: string) => {
    setData(null);
    api<Loaded>(`/content?site=${encodeURIComponent(id)}`).then((r) => setData({ site: r.site, live: r.live, draft: r.draft })).catch((e) => toast(friendly(e), "error"));
    api<{ photos: Uploaded[] }>(`/media?site=${encodeURIComponent(id)}`).then((r) => setUploaded(r.photos)).catch(() => setUploaded([]));
  }, [toast]);
  useEffect(() => { if (siteId) load(siteId); }, [siteId, load]);

  const original = (slug: string) => defaultFor(galleryPath(slug)) ?? "[]";
  const effective = (slug: string): string[] => {
    const path = galleryPath(slug);
    const raw = data && path in data.draft ? data.draft[path] ?? original(slug) : data?.live[path] ?? original(slug);
    return parseGallery(raw) ?? [];
  };
  const waiting = (slug: string) => !!data && galleryPath(slug) in data.draft;
  const custom = (slug: string) => JSON.stringify(effective(slug)) !== original(slug);

  const info = (id: string): Info => {
    const b = BUILT_IN.get(id);
    if (b) return { id, alt: b.alt, category: b.category };
    const u = uploaded.find((x) => x.id === id);
    return { id, alt: u?.alt ?? "Uploaded photo", category: u?.category ?? null };
  };

  const save = async (slug: string, ids: string[] | null, message?: string) => {
    const path = galleryPath(slug);
    // Show the new order straight away, then let the saved copy replace it.
    if (ids && data) setData({ ...data, draft: { ...data.draft, [path]: JSON.stringify(ids) } });
    try {
      const r = await api<Loaded>("/content", { method: "PUT", body: { site: siteId, changes: { [path]: ids ? JSON.stringify(ids) : null } } });
      setData({ site: r.site, live: r.live, draft: r.draft });
      if (message) toast(message, "ok");
    } catch (e) { toast(friendly(e), "error"); load(siteId); }
  };

  // One click puts this gallery live. Only this gallery's change is published; other waiting changes are left alone.
  const publishGallery = async (slug: string) => {
    setPublishing(slug);
    try {
      const r = await api<Loaded>("/content/publish", { method: "POST", body: { site: siteId, paths: [galleryPath(slug)] } });
      setData({ site: r.site, live: r.live, draft: r.draft });
      toast(`Gallery is live on ${r.site.host}.`, "ok");
    } catch (e) { toast(friendly(e), "error"); } finally { setPublishing(null); }
  };

  const waitingCount = data ? Object.keys(data.draft).length : 0;
  const host = data?.site.host;
  const groups = EDITABLE_IMAGES.filter((g) => defaultFor(galleryPath(g.key)) !== undefined);

  return (
    <div>
      <PageHeader title="Gallery" subtitle={mayPublish ? "Choose which photos show in each development's gallery and the order they appear in. When you are happy, press Publish changes." : "Choose which photos show in each development's gallery and the order they appear in. The main admin publishes your changes."} />
      {owner && <SiteSwitch sites={sites} value={siteId} onChange={setSiteId} />}
      {!owner && host && <p className="mb-5 text-[14px] text-muted">You're editing <strong className="font-semibold text-ink">{host}</strong>.</p>}
      {waitingCount > 0 && (
        <Link to="/publish" className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-leaf/40 bg-leaf/10 px-5 py-3.5 text-teal-dark transition hover:bg-leaf/20">
          <span className="text-[14.5px] font-medium">{waitingCount === 1 ? "1 change is saved but not published yet." : `${waitingCount} changes are saved but not published yet.`}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold"><Rocket className="h-4 w-4" aria-hidden="true" /> Review and publish</span>
        </Link>
      )}
      {!data ? <Card className="p-10"><Spinner /></Card> : (
        <div className="space-y-6">
          {groups.map((g) => {
            const ids = effective(g.key);
            return (
              <Card key={g.key} className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-[22px] text-teal">{g.title}</h2>
                    <span className="text-[14px] text-muted">{ids.length === 1 ? "1 photo" : `${ids.length} photos`}</span>
                    {waiting(g.key) ? <Pill className="bg-amber-100 text-amber-800">Not published yet</Pill> : custom(g.key) ? <Pill>Changed</Pill> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(custom(g.key) || waiting(g.key)) && (
                      <Button variant="ghost" onClick={() => void save(g.key, null, "Back to the original gallery.")}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore original</Button>
                    )}
                    <a href={`https://${host}${g.href}?cp-preview=1#gallery`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 px-2 text-[13.5px] font-semibold text-brand hover:underline">
                      Preview <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <Button variant={waiting(g.key) && mayPublish ? "secondary" : "primary"} onClick={() => setAdding({ slug: g.key, name: g.title })} disabled={ids.length >= GALLERY_MAX}><Plus className="h-4 w-4" aria-hidden="true" /> Add photos</Button>
                    {waiting(g.key) && mayPublish && <Button onClick={() => void publishGallery(g.key)} busy={publishing === g.key}><Rocket className="h-4 w-4" aria-hidden="true" /> Publish changes</Button>}
                  </div>
                </div>
                {ids.length > 0 && ids.length < 3 && (
                  <p className="border-b border-line bg-amber-50 px-5 py-3 text-[14px] text-amber-900">Visitors won't see the gallery until it has at least 3 photos.</p>
                )}
                {ids.length === 0 ? (
                  <p className="px-5 py-10 text-center text-[14.5px] text-muted">This gallery is empty. Add photos to show it on the website.</p>
                ) : (
                  <ol className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {ids.map((id, i) => {
                      const m = info(id);
                      return (
                        <li key={id} draggable
                          onDragStart={(e) => { setDrag({ slug: g.key, from: i }); e.dataTransfer.effectAllowed = "move"; }}
                          onDragOver={(e) => { if (drag?.slug === g.key) e.preventDefault(); }}
                          onDrop={(e) => { e.preventDefault(); if (drag?.slug === g.key && drag.from !== i) void save(g.key, move(ids, drag.from, i)); setDrag(null); }}
                          onDragEnd={() => setDrag(null)}
                          className={`min-w-0 overflow-hidden rounded-xl border bg-white transition ${drag?.slug === g.key && drag.from === i ? "border-brand opacity-50" : "border-line"}`}>
                          <div className="relative">
                            <img src={thumb(id)} alt={m.alt} loading="lazy" draggable={false} className="aspect-[4/3] w-full cursor-grab bg-ground object-cover" />
                            <span className="absolute left-2 top-2 grid h-6 min-w-6 place-items-center rounded-md bg-teal-dark/85 px-1.5 text-[12px] font-bold text-white">{i + 1}</span>
                          </div>
                          <div className="px-2.5 pb-2.5 pt-2">
                            <p className="truncate text-[12.5px] font-semibold text-ink">{typeLabel(m.category)}</p>
                            <p className="truncate text-[12px] text-muted" title={m.alt}>{m.alt}</p>
                            <div className="mt-2 flex items-center gap-1">
                              <button type="button" onClick={() => void save(g.key, move(ids, i, 0))} disabled={i === 0} aria-label={`Move photo ${i + 1} to the start`} title="Move to the start"
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-brand hover:text-brand disabled:opacity-35"><ArrowLeftToLine className="h-4 w-4" aria-hidden="true" /></button>
                              <button type="button" onClick={() => void save(g.key, move(ids, i, i - 1))} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} title="Move earlier"
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-brand hover:text-brand disabled:opacity-35"><ArrowLeft className="h-4 w-4" aria-hidden="true" /></button>
                              <button type="button" onClick={() => void save(g.key, move(ids, i, i + 1))} disabled={i === ids.length - 1} aria-label={`Move photo ${i + 1} later`} title="Move later"
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-brand hover:text-brand disabled:opacity-35"><ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                              <button type="button" onClick={() => void save(g.key, ids.filter((x) => x !== id), "Photo removed.")} aria-label={`Remove photo ${i + 1} from the gallery`} title="Remove from the gallery"
                                className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"><X className="h-4 w-4" aria-hidden="true" /></button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </Card>
            );
          })}
        </div>
      )}
      {adding && (
        <AddModal site={siteId} slug={adding.slug} name={adding.name} current={effective(adding.slug)} uploaded={uploaded} onClose={() => setAdding(null)}
          onAdd={async (add, now) => {
            if (now) setUploaded((u) => [now, ...u]);
            await save(adding.slug, [...effective(adding.slug), ...add], add.length > 1 ? "Photos added." : "Photo added.");
            setAdding(null);
          }} />
      )}
    </div>
  );
}
