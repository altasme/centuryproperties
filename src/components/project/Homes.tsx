import { useEffect, useState } from "react";
import { Bath, BedDouble, CarFront, ChevronDown, Ruler } from "lucide-react";
import type { PublicComponent, PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { openQuote } from "../inquiry/QuoteDialog";
import { useSpecialists } from "../../lib/useSpecialists";
import { Chip } from "../ui/Chip";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { HomeVideo } from "./HomeVideo";

// Areas render as published (77.80, not 77.8).
const sqm = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2)} sqm`;

export function specRowsFor(c: PublicComponent): { label: string; value: string }[] {
  const L = getContent().project.specLabels;
  const rows = [...c.specRows];
  if (c.floorAreaSqm != null) rows.push({ label: L.floorArea, value: sqm(c.floorAreaSqm) });
  if (c.lotAreaMinSqm != null) rows.push({ label: L.lotArea, value: c.lotAreaMaxSqm != null ? `${c.lotAreaMinSqm} to ${sqm(c.lotAreaMaxSqm)}` : sqm(c.lotAreaMinSqm) });
  if (c.bedrooms != null) rows.push({ label: L.bedrooms, value: `${c.bedrooms}${c.bedroomsNote ? `, ${c.bedroomsNote}` : ""}` });
  if (c.baths != null) rows.push({ label: L.baths, value: String(c.baths) });
  if (c.carports != null) rows.push({ label: L.carports, value: String(c.carports) });
  return rows;
}

function Rooms({ rooms }: { rooms: Record<string, string[]> }) {
  const t = getContent().project;
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-5 border-t border-line pt-4">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between text-left text-[15px] font-semibold text-ink lg:pointer-events-none">
        {t.roomsHeading}
        <ChevronDown className={`h-5 w-5 transition lg:hidden ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div className={`${open ? "grid" : "hidden"} gap-5 pt-2 sm:grid-cols-2 lg:grid`}>
        {Object.entries(rooms).map(([floor, list]) => (
          <div key={floor}>
            <p className="text-[15px] font-semibold text-ink">{floor}</p>
            <ul className="mt-2 space-y-1 text-[14.5px] text-muted">{list.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ComponentCard({ project, c, wide, anchorId }: { project: PublicProject; c: PublicComponent; wide?: boolean; anchorId?: string }) {
  const t = getContent().project;
  const specialists = useSpecialists();
  const rows = specRowsFor(c);
  return (
    <article id={anchorId} className={`relative flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-line ${wide ? "lg:grid lg:grid-cols-2" : ""}`}>
      {c.coverMediaId
        ? <ResponsiveImage id={c.coverMediaId} sizes={wide ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} className={wide ? "aspect-[4/3] lg:aspect-auto lg:min-h-[420px]" : "aspect-[4/3]"} />
        : <div className="flex aspect-[4/3] items-end bg-[linear-gradient(135deg,var(--p-tint),color-mix(in_srgb,var(--p-accent)_18%,white))] p-6" aria-hidden="true"><span className="font-display text-[34px] leading-none text-[color:var(--p-deep)]/70">{c.name}</span></div>}
      <div className="flex flex-1 flex-col p-6 lg:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="neutral">{c.typeLabel}</Chip>
          {c.status && <Chip tone="accent">{c.status}</Chip>}
        </div>
        <h3 className="mt-4 text-[28px] leading-tight text-ink">{c.name}</h3>
        {c.unitCountText && <p className="mt-1 text-[16px] font-semibold text-[color:var(--p-deep)]">{c.unitCountText}</p>}
        {(c.bedrooms != null || c.baths != null || c.carports != null || c.floorAreaSqm != null) && (
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold text-ink">
            {c.bedrooms != null && <li className="inline-flex items-center gap-1.5"><BedDouble className="h-[18px] w-[18px] text-[color:var(--p-accent)]" aria-hidden="true" />{c.bedrooms} <span className="font-normal text-muted">{t.specLabels.bedrooms}</span></li>}
            {c.baths != null && <li className="inline-flex items-center gap-1.5"><Bath className="h-[18px] w-[18px] text-[color:var(--p-accent)]" aria-hidden="true" />{c.baths} <span className="font-normal text-muted">{t.specLabels.baths}</span></li>}
            {c.carports != null && <li className="inline-flex items-center gap-1.5"><CarFront className="h-[18px] w-[18px] text-[color:var(--p-accent)]" aria-hidden="true" />{c.carports} <span className="font-normal text-muted">{t.specLabels.carports}</span></li>}
            {c.floorAreaSqm != null && <li className="inline-flex items-center gap-1.5"><Ruler className="h-[18px] w-[18px] text-[color:var(--p-accent)]" aria-hidden="true" />{sqm(c.floorAreaSqm)}</li>}
          </ul>
        )}
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{c.description}</p>
        {c.unitTypes && (
          <div className="mt-4">
            <p className="sr-only">{t.unitTypes}</p>
            <ul className="flex flex-wrap gap-1.5">{c.unitTypes.map((u) => <li key={u}><Chip tone="planned">{u}</Chip></li>)}</ul>
          </div>
        )}
        {rows.length > 0 && (
          <dl className="mt-5 divide-y divide-line border-y border-line text-[15px]">
            {rows.map((r) => (
              <div key={r.label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">{r.label}</dt>
                <dd className="text-right font-semibold text-ink">{r.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {c.features.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-[14.5px] text-ink/80">
            {c.features.map((f) => <li key={f} className="flex gap-2"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[color:var(--p-accent)]" aria-hidden="true" />{f}</li>)}
          </ul>
        )}
        {c.rooms && <Rooms rooms={c.rooms} />}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
          {specialists.length > 0 && (
            <>
              <button onClick={(e) => openQuote({ homeName: c.name, projectSlug: project.slug, componentSlug: c.slug, mode: "quote", opener: e.currentTarget })}
                className="inline-flex min-h-12 items-center rounded-md bg-cp-green px-5 text-[15px] font-semibold text-white transition-colors hover:bg-cp-green-hover">
                {getContent().quote.button}
              </button>
              <button onClick={(e) => openQuote({ homeName: c.name, projectSlug: project.slug, componentSlug: c.slug, mode: "visit", opener: e.currentTarget })}
                className="inline-flex min-h-12 items-center rounded-md border-2 border-cp-green px-5 text-[15px] font-semibold text-cp-green transition-colors hover:bg-cp-green hover:text-white">
                {getContent().quote.visitButton}
              </button>
            </>
          )}
          {c.floorPlans.length > 0 && (
            <a href="#plans" onClick={() => window.dispatchEvent(new CustomEvent("cp-plan-tab", { detail: c.groupLabel ? c.anchor : c.id }))}
              className="inline-flex min-h-12 items-center text-[15px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{t.sectionNav.plans}</a>
          )}
        </div>
      </div>
    </article>
  );
}

function CompareTable({ items }: { items: PublicComponent[] }) {
  const L = getContent().project.specLabels;
  const rows: { label: string; get: (c: PublicComponent) => string }[] = [
    { label: L.type, get: (c) => c.typeLabel },
    { label: L.floorArea, get: (c) => (c.floorAreaSqm != null ? sqm(c.floorAreaSqm) : "") },
    { label: L.lotArea, get: (c) => (c.lotAreaMinSqm != null ? `${c.lotAreaMinSqm} to ${c.lotAreaMaxSqm} sqm` : "") },
    { label: L.bedrooms, get: (c) => (c.bedrooms != null ? `${c.bedrooms}${c.bedroomsNote ? `, ${c.bedroomsNote}` : ""}` : "") },
    { label: L.baths, get: (c) => (c.baths != null ? String(c.baths) : "") },
    { label: L.carports, get: (c) => (c.carports != null ? String(c.carports) : "") },
    { label: L.extras, get: (c) => c.features.join("; ") },
  ];
  return (
    <div className="mt-8 overflow-x-auto rounded-lg bg-white ring-1 ring-line">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <thead>
          <tr className="border-b border-line">
            <td className="p-4" />
            {items.map((c) => <th key={c.id} scope="col" className="p-4 font-display text-[21px] font-normal text-ink">{c.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-black/6 last:border-0">
              <th scope="row" className="p-4 font-medium text-muted">{r.label}</th>
              {items.map((c) => <td key={c.id} className="p-4 align-top text-ink">{r.get(c)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Homes({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const tabs = p.homes.tabs
    .map((tab) => ({ ...tab, items: tab.componentIds.map((id) => p.components.find((c) => c.id === id)).filter((c): c is PublicComponent => !!c) }))
    .filter((tab) => tab.items.length);
  const [active, setActive] = useState(tabs[0]?.key);
  const [compare, setCompare] = useState(false);
  // Deep links such as #mykonos open the tab that holds the component.
  useEffect(() => {
    const sync = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const tab = tabs.find((x) => x.key === h || x.items.some((c) => c.anchor === h));
      if (tab) { setActive(tab.key); requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView()); }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!tabs.length) return null;
  const many = tabs.length > 1;

  return (
    <section id="homes" className="section-y bg-stone" aria-labelledby="homes-h">
      <div className="container-x">
        <Reveal className="max-w-3xl">
          <h2 id="homes-h" className="text-[34px] leading-[1.1] lg:text-[48px]">{p.homes.heading}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">{p.homes.intro}</p>
        </Reveal>

        {many && (
          <div role="tablist" aria-label={p.homes.heading} className="no-scrollbar -mx-1 mt-10 flex gap-2 overflow-x-auto pb-1"
            onKeyDown={(e) => {
              const i = tabs.findIndex((x) => x.key === active);
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
                setActive(n.key); document.getElementById(`tab-${n.key}`)?.focus();
              }
            }}>
            {tabs.map((tab) => (
              <button key={tab.key} id={`tab-${tab.key}`} role="tab" aria-selected={active === tab.key} aria-controls={`panel-${tab.key}`} tabIndex={active === tab.key ? 0 : -1}
                onClick={() => setActive(tab.key)}
                className={`min-h-12 whitespace-nowrap rounded-md px-5 text-[15px] font-semibold transition ${active === tab.key ? "bg-[color:var(--p-deep)] text-white" : "bg-white text-ink ring-1 ring-black/10 hover:ring-[color:var(--p-accent)]"}`}>
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {tabs.map((tab) => (
          <div key={tab.key} id={many ? `panel-${tab.key}` : undefined} role={many ? "tabpanel" : undefined} aria-labelledby={many ? `tab-${tab.key}` : undefined}
            hidden={many && active !== tab.key} className="mt-8">
            {/* Shared anchors (a group of towers) mark the panel; unique anchors mark their own card. */}
            {[...new Set(tab.items.map((c) => c.anchor))].filter((a) => tab.items.filter((c) => c.anchor === a).length > 1).map((a) => <span key={a} id={a} aria-hidden="true" />)}
            {tab.intro && <p className="mb-6 max-w-3xl text-[16px] leading-relaxed text-ink/80">{tab.intro}</p>}
            {tab.notes.length > 0 && <p className="mb-6 text-[15px] font-medium text-[color:var(--p-deep)]">{tab.notes.join(" · ")}</p>}
            <div className={tab.video ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10" : ""}>
              <div className={`grid gap-6 ${tab.items.length === 1 ? "" : tab.items.length === 2 ? "md:grid-cols-2" : tab.video ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3"}`}>
                {tab.items.map((c) => <ComponentCard key={c.id} project={p} c={c} wide={tab.items.length === 1 && !tab.video} anchorId={tab.items.filter((x) => x.anchor === c.anchor).length === 1 ? c.anchor : undefined} />)}
              </div>
              {tab.video && <div className="lg:sticky lg:top-[calc(var(--header-h)+76px)]"><HomeVideo video={tab.video} /></div>}
            </div>
            {p.homes.compare && tab.items.length > 1 && (
              <div className="mt-8">
                <button onClick={() => setCompare((v) => !v)} aria-expanded={compare}
                  className="inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-5 text-[15px] font-semibold text-ink ring-1 ring-black/10 transition hover:ring-[color:var(--p-accent)]">
                  {compare ? t.compareHide : t.compareShow}<ChevronDown className={`h-4 w-4 transition ${compare ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {compare && <CompareTable items={tab.items} />}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
