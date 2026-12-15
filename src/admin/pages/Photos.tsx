import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ImagePlus, RotateCcw, Upload, Rocket } from "lucide-react";
import { api, ApiError, friendly, type Site } from "../api";
import { useAuth, can } from "../auth";
import { saveChanges } from "../saveFlow";
import { Button, Card, Modal, PageHeader, Pill, Spinner, inputCls, useToast } from "../ui";
import { SiteSwitch } from "../SiteSwitch";
import { EDITABLE_IMAGES, defaultFor } from "../../content/editable";
import { mediaBase } from "../../content/mediaUrl";
import { MAX_PHOTO_MB, prepareImage, prepareMessage, uploadPrepared, type Prepared } from "../imageTools";

interface Loaded { site: Site; live: Record<string, string>; draft: Record<string, string | null> }
interface Photo { id: string; alt: string; width: number; height: number; widths: number[] }

const thumb = (id: string) => `${mediaBase(id)}/${id}-480.webp`;

function ReplaceModal({ site, label, mayPublish, onClose, onPick }: { site: string; label: string; mayPublish: boolean; onClose: () => void; onPick: (id: string) => Promise<void> }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  useEffect(() => { api<{ photos: Photo[] }>(`/media?site=${encodeURIComponent(site)}`).then((r) => setPhotos(r.photos)).catch(() => setPhotos([])); }, [site]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    try { setPrepared(await prepareImage(file)); } catch (e) { toast(prepareMessage(e), "error"); }
  };
  const useNew = async () => {
    if (!prepared) return;
    if (!alt.trim()) { toast("Please describe the photo in a few words first.", "error"); return; }
    setBusy(true);
    try { const { id } = await uploadPrepared(site, alt.trim(), prepared); await onPick(id); }
    catch (e) { toast(e instanceof ApiError ? friendly(e) : "That didn't work. Please try again.", "error"); setBusy(false); }
  };
  const useOld = async (id: string) => { setBusy(true); try { await onPick(id); } catch (e) { toast(friendly(e), "error"); setBusy(false); } };

  return (
    <Modal title={`Change photo: ${label}`} onClose={onClose} width="max-w-2xl"
      footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button><Button onClick={useNew} busy={busy} disabled={!prepared}>{mayPublish ? "Use and publish" : "Use this photo"}</Button></>}>
      <div className="space-y-5">
        <div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => void choose(e.target.files?.[0])} />
          {!prepared ? (
            <button type="button" onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void choose(e.dataTransfer.files?.[0]); }}
              className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line bg-ground px-6 py-9 text-center transition hover:border-brand hover:bg-white">
              <Upload className="h-6 w-6 text-brand" aria-hidden="true" />
              <span className="text-[15px] font-semibold text-ink">Choose a photo from your computer</span>
              <span className="text-[13px] text-muted">JPG, PNG or WebP, up to {MAX_PHOTO_MB} MB and at least 600 pixels wide. Larger photos look sharper.</span>
            </button>
          ) : (
            <div className="space-y-3">
              <img src={prepared.previewUrl} alt="Your chosen photo" className="max-h-64 w-full rounded-xl border border-line object-cover" />
              <div className="flex items-center justify-between text-[13px] text-muted">
                <span>{prepared.width} by {prepared.height} pixels</span>
                <button type="button" onClick={() => setPrepared(null)} className="font-semibold text-brand hover:underline">Choose a different photo</button>
              </div>
              <div>
                <label htmlFor="photo-alt" className="mb-1.5 block text-[14px] font-semibold text-ink">What does the photo show?</label>
                <input id="photo-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} className={inputCls} placeholder="For example: Pool and clubhouse at dusk" />
                <p className="mt-1.5 text-[13px] text-muted">A few words, for people who can't see the photo. Search engines read it too.</p>
              </div>
            </div>
          )}
        </div>
        {photos && photos.length > 0 && (
          <div>
            <h3 className="mb-2 text-[14px] font-semibold text-ink">Or use a photo you uploaded before</h3>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {photos.map((p) => (
                <button key={p.id} type="button" disabled={busy} onClick={() => void useOld(p.id)} className="group overflow-hidden rounded-lg border border-line bg-ground text-left transition hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  <img src={thumb(p.id)} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function Photos() {
  const { me } = useAuth();
  const toast = useToast();
  const owner = me!.admin.role === "owner";
  const mayPublish = can(me!, "publish");
  const sites = me!.sites;
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [data, setData] = useState<Loaded | null>(null);
  const [picking, setPicking] = useState<{ path: string; label: string } | null>(null);

  const load = useCallback((id: string) => {
    setData(null);
    api<Loaded>(`/content?site=${encodeURIComponent(id)}`).then((r) => setData({ site: r.site, live: r.live, draft: r.draft })).catch((e) => toast(friendly(e), "error"));
  }, [toast]);
  useEffect(() => { if (siteId) load(siteId); }, [siteId, load]);

  const original = (path: string) => defaultFor(path) ?? "";
  const waiting = (path: string) => !!data && path in data.draft;
  const effective = (path: string): string => {
    if (!data) return original(path);
    if (path in data.draft) return data.draft[path] ?? original(path);
    return data.live[path] ?? original(path);
  };
  const isCustom = (path: string) => effective(path) !== original(path);

  // People who can publish put the change live in the same step; others save it for the main admin to publish.
  const save = async (path: string, value: string | null, what: string) => {
    const { loaded: r, published } = await saveChanges(siteId, { [path]: value }, mayPublish);
    setData({ site: r.site, live: r.live, draft: r.draft });
    toast(published ? `${what} It's live on ${data?.site.host ?? "your website"}.` : mayPublish ? `${what}` : `${what} The main admin will publish it.`, "ok");
  };
  const waitingCount = data ? Object.keys(data.draft).length : 0;
  const host = data?.site.host;

  return (
    <div>
      <PageHeader title="Photos" subtitle="Swap the photos on your website. Changes wait for you to publish them." />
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
          {EDITABLE_IMAGES.map((g) => {
            const slots = g.slots.filter((s) => defaultFor(s.path) !== undefined);
            if (!slots.length) return null;
            return (
              <Card key={g.key} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <h2 className="font-display text-[22px] text-teal">{g.title}</h2>
                  <a href={`https://${host}${g.href}?cp-preview=1`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand hover:underline">
                    Preview page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <ul className="divide-y divide-line">
                  {slots.map((s) => {
                    const id = effective(s.path);
                    return (
                      <li key={s.path} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <img src={thumb(id)} alt="" loading="lazy" className="h-[72px] w-[108px] shrink-0 rounded-lg border border-line bg-ground object-cover" />
                        <div className="min-w-0 flex-1 basis-56">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14.5px] font-semibold text-ink">{s.label}</span>
                            {waiting(s.path) ? <Pill className="bg-amber-100 text-amber-800">Not published yet</Pill> : isCustom(s.path) ? <Pill>Changed</Pill> : null}
                          </div>
                          {s.hint && <p className="mt-0.5 text-[13px] text-muted">{s.hint}</p>}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {(isCustom(s.path) || waiting(s.path)) && (
                            <Button variant="ghost" onClick={() => void save(s.path, null, "Back to the original photo.").catch((e) => toast(friendly(e), "error"))}>
                              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore original
                            </Button>
                          )}
                          <Button variant="secondary" onClick={() => setPicking({ path: s.path, label: s.label })}><ImagePlus className="h-4 w-4" aria-hidden="true" /> Change photo</Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
      {picking && (
        <ReplaceModal site={siteId} label={picking.label} mayPublish={mayPublish} onClose={() => setPicking(null)}
          onPick={async (id) => { await save(picking.path, id, "Photo saved."); setPicking(null); }} />
      )}
    </div>
  );
}
