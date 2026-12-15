import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Rocket, History, Trash2 } from "lucide-react";
import { api, friendly, type Site } from "../api";
import { useAuth, can } from "../auth";
import { Button, Card, EmptyState, Modal, PageHeader, Spinner, useToast } from "../ui";
import { SiteSwitch } from "../SiteSwitch";
import { dateTimeFull } from "../format";
import { defaultFor, editableField, imageGroupOfPath, imageSlot, isGalleryPath, isImagePath, pageOfPath, parseGallery } from "../../content/editable";
import { mediaBase } from "../../content/mediaUrl";

interface Loaded { site: Site; live: Record<string, string>; draft: Record<string, string | null> }
interface Version { id: number; summary: string; by: string; at: string }

const short = (s: string) => (s.length > 160 ? `${s.slice(0, 157)}...` : s);
const thumb = (id: string) => `${mediaBase(id)}/${id}-480.webp`;

/** Plain sentences about what changed in a gallery: photos added, removed, or just a new order. */
function galleryChange(was: string, now: string): { lines: string[]; added: string[] } {
  const a = parseGallery(was) ?? []; const b = parseGallery(now) ?? [];
  const added = b.filter((id) => !a.includes(id)); const removed = a.filter((id) => !b.includes(id));
  const n = (k: number) => (k === 1 ? "1 photo" : `${k} photos`);
  const lines: string[] = [`The gallery has ${n(a.length)} now and will have ${n(b.length)}.`];
  if (added.length) lines.push(`${n(added.length)} added.`);
  if (removed.length) lines.push(`${n(removed.length)} removed.`);
  if (!added.length && !removed.length) lines.push("The photos are the same, in a new order.");
  else if (b.filter((id) => a.includes(id)).join() !== a.filter((id) => b.includes(id)).join()) lines.push("The order has changed too.");
  return { lines, added };
}

export function Publish() {
  const { me } = useAuth();
  const toast = useToast();
  const owner = me!.admin.role === "owner";
  const mayPublish = can(me!, "publish");
  const sites = me!.sites;
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [data, setData] = useState<Loaded | null>(null);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<null | "publish" | "discard" | { restore: number | "original"; label: string }>(null);

  const load = useCallback((id: string) => {
    setData(null); setVersions(null);
    api<Loaded>(`/content?site=${encodeURIComponent(id)}`).then((r) => setData({ site: r.site, live: r.live, draft: r.draft })).catch((e) => toast(friendly(e), "error"));
    api<{ versions: Version[] }>(`/content/versions?site=${encodeURIComponent(id)}`).then((r) => setVersions(r.versions)).catch(() => setVersions([]));
  }, [toast]);
  useEffect(() => { if (siteId) load(siteId); }, [siteId, load]);

  const run = async (path: string, body: unknown, ok: string) => {
    setBusy(true);
    try { await api(path, { method: "POST", body }); toast(ok, "ok"); setConfirm(null); load(siteId); }
    catch (e) { toast(friendly(e), "error"); } finally { setBusy(false); }
  };

  const host = data?.site.host;
  const paths = data ? Object.keys(data.draft) : [];
  const groups = new Map<string, { href: string; items: string[] }>();
  for (const p of paths) {
    const pg = pageOfPath(p); const ig = imageGroupOfPath(p);
    const title = pg?.title ?? ig?.title ?? "Other";
    const href = pg?.href ?? ig?.href ?? "/";
    if (!groups.has(title)) groups.set(title, { href, items: [] });
    groups.get(title)!.items.push(p);
  }
  const was = (p: string) => data!.live[p] ?? defaultFor(p) ?? "";
  const now = (p: string) => data!.draft[p] ?? defaultFor(p) ?? "";

  return (
    <div>
      <PageHeader title="Publish" subtitle="Review what has changed, then put it on your website. You can always go back to an earlier version." />
      {owner && <SiteSwitch sites={sites} value={siteId} onChange={setSiteId} />}
      {!owner && host && <p className="mb-5 text-[14px] text-muted">You're publishing to <strong className="font-semibold text-ink">{host}</strong>.</p>}
      {!data ? <Card className="p-10"><Spinner /></Card> : (
        <div className="space-y-6">
          {paths.length === 0 ? (
            <Card className="p-2"><EmptyState icon={<Rocket className="h-6 w-6" />} title="Everything is published" body={`What visitors see on ${host} matches your latest saved work.`} /></Card>
          ) : (
            <>
              <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h2 className="text-[17px] font-semibold text-ink">{paths.length === 1 ? "1 change is waiting" : `${paths.length} changes are waiting`}</h2>
                  <p className="text-[14px] text-muted">{mayPublish ? `Publishing puts them on ${host} straight away.` : "The main admin will publish these for you."}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setConfirm("discard")}><Trash2 className="h-4 w-4" aria-hidden="true" /> Discard all</Button>
                  {mayPublish && <Button onClick={() => setConfirm("publish")}><Rocket className="h-4 w-4" aria-hidden="true" /> Publish to {host}</Button>}
                </div>
              </Card>
              {[...groups.entries()].map(([title, g]) => (
                <Card key={title} className="overflow-hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <h3 className="font-display text-[20px] text-teal">{title}</h3>
                    <a href={`https://${host}${g.href}?cp-preview=1`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand hover:underline">Preview with changes <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
                  </div>
                  <ul className="divide-y divide-line">
                    {g.items.map((p) => {
                      const label = isGalleryPath(p) ? `${imageGroupOfPath(p)?.title ?? ""} gallery` : editableField(p)?.field.label ?? imageSlot(p)?.label ?? p;
                      return (
                        <li key={p} className="px-5 py-4">
                          <p className="mb-2 text-[14px] font-semibold text-ink">{label}</p>
                          {isGalleryPath(p) ? (() => {
                            const c = galleryChange(was(p), now(p));
                            return (
                              <div className="space-y-2.5">
                                <p className="text-[14px] text-ink">{c.lines.join(" ")}</p>
                                {c.added.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    {c.added.slice(0, 8).map((id) => <img key={id} src={thumb(id)} alt="Photo being added" className="h-14 w-20 rounded-md border border-leaf object-cover" />)}
                                    {c.added.length > 8 && <span className="self-center text-[13px] font-semibold text-muted">and {c.added.length - 8} more</span>}
                                  </div>
                                )}
                              </div>
                            );
                          })() : isImagePath(p) ? (
                            <div className="flex flex-wrap items-center gap-3">
                              <img src={thumb(was(p))} alt="Before" className="h-14 w-20 rounded-md border border-line object-cover opacity-70" />
                              <span className="text-[13px] font-semibold text-muted">becomes</span>
                              <img src={thumb(now(p))} alt="After" className="h-14 w-20 rounded-md border border-leaf object-cover" />
                            </div>
                          ) : (
                            <div className="grid gap-2 text-[14px] sm:grid-cols-2">
                              <p className="rounded-lg bg-ground px-3 py-2 text-muted"><span className="mb-0.5 block text-[12px] font-semibold">Now on the website</span>{short(was(p))}</p>
                              <p className="rounded-lg bg-leaf/10 px-3 py-2 text-ink"><span className="mb-0.5 block text-[12px] font-semibold text-teal-dark">After publishing</span>{short(now(p))}</p>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              ))}
            </>
          )}

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4"><History className="h-[18px] w-[18px] text-muted" aria-hidden="true" /><h2 className="text-[16px] font-semibold">Earlier versions</h2></div>
            {!versions ? <div className="p-6"><Spinner /></div> : (
              <ul className="divide-y divide-line">
                {versions.map((v) => (
                  <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0"><p className="text-[14.5px] font-medium text-ink">{v.summary}</p><p className="text-[13px] text-muted">{dateTimeFull(v.at)} by {v.by}</p></div>
                    {mayPublish && <Button variant="secondary" disabled={paths.length > 0} title={paths.length ? "Publish or discard your waiting changes first." : undefined} onClick={() => setConfirm({ restore: v.id, label: dateTimeFull(v.at) })}>Go back to this</Button>}
                  </li>
                ))}
                <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div><p className="text-[14.5px] font-medium text-ink">The original wording and photos</p><p className="text-[13px] text-muted">How the website looked before any changes.</p></div>
                  {mayPublish && <Button variant="secondary" disabled={paths.length > 0} title={paths.length ? "Publish or discard your waiting changes first." : undefined} onClick={() => setConfirm({ restore: "original", label: "the original" })}>Go back to this</Button>}
                </li>
              </ul>
            )}
          </Card>
        </div>
      )}

      {confirm === "publish" && (
        <Modal title={`Publish to ${host}?`} onClose={() => setConfirm(null)} width="max-w-md"
          footer={<><Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>Not yet</Button><Button busy={busy} onClick={() => run("/content/publish", { site: siteId }, `Published. Your changes are live on ${host}.`)}>Publish now</Button></>}>
          <p className="text-[14.5px] text-ink">{paths.length === 1 ? "This 1 change" : `These ${paths.length} changes`} will go live on {host} straight away. You can go back to an earlier version at any time.</p>
        </Modal>
      )}
      {confirm === "discard" && (
        <Modal title="Discard all waiting changes?" onClose={() => setConfirm(null)} width="max-w-md"
          footer={<><Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>Keep them</Button><Button variant="danger" busy={busy} onClick={() => run("/content/discard", { site: siteId }, "Changes discarded.")}>Discard</Button></>}>
          <p className="text-[14.5px] text-ink">Your website won't change. The waiting edits and photo swaps will be thrown away.</p>
        </Modal>
      )}
      {confirm && typeof confirm === "object" && (
        <Modal title="Go back to an earlier version?" onClose={() => setConfirm(null)} width="max-w-md"
          footer={<><Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>Cancel</Button><Button busy={busy} onClick={() => run("/content/restore", { site: siteId, versionId: confirm.restore }, `${host} now shows ${confirm.label === "the original" ? "the original wording and photos" : "that version"}.`)}>Go back</Button></>}>
          <p className="text-[14.5px] text-ink">{host} will show {confirm.label === "the original" ? "the original wording and photos" : `the version from ${confirm.label}`}. This goes live straight away, and you can publish again afterwards.</p>
        </Modal>
      )}
    </div>
  );
}
