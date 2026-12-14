import { useEffect, useState } from "react";
import { ZoomIn } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { track } from "../../lib/analytics";
import { useCaptured } from "../../lib/inquiry/useVisitor";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Placeholder } from "../ui/Placeholder";
import { Reveal } from "../ui/Reveal";
import { Lightbox } from "./Lightbox";
import { specRowsFor } from "./Homes";

export function FloorPlans({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const { openPrompt } = useInquiry();
  const captured = useCaptured();
  // Group towers that share one anchor (the Resort Residences) into a single tab.
  const tabs: { key: string; label: string; comps: typeof p.components }[] = [];
  for (const c of p.components) {
    const key = c.groupLabel ? c.anchor : c.id;
    const tab = tabs.find((x) => x.key === key);
    if (tab) tab.comps.push(c); else tabs.push({ key, label: c.groupLabel ?? c.name, comps: [c] });
  }
  const [active, setActive] = useState((tabs.find((x) => x.comps.some((c) => c.floorPlans.length)) ?? tabs[0])?.key);
  const [zoom, setZoom] = useState<{ ids: string[]; i: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<string>).detail);
    window.addEventListener("cp-plan-tab", on);
    return () => window.removeEventListener("cp-plan-tab", on);
  }, []);
  if (!tabs.length) return null;
  const tab = tabs.find((x) => x.key === active) ?? tabs[0];
  const plans = tab.comps.flatMap((c) => c.floorPlans.map((f) => ({ ...f, c })));
  const rows = tab.comps.length === 1 ? specRowsFor(tab.comps[0]) : [];

  return (
    <section id="plans" className="section-y bg-[color:var(--p-tint)]" aria-labelledby="plans-h">
      <div className="container-x">
        <Reveal>
          <h2 id="plans-h" className="text-[34px] leading-[1.1] lg:text-[48px]">{t.sectionNav.plans}</h2>
        </Reveal>
        <div role="tablist" aria-label={t.sectionNav.plans} className="no-scrollbar -mx-1 mt-8 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((x) => (
            <button key={x.key} role="tab" aria-selected={x.key === tab.key} onClick={() => setActive(x.key)}
              className={`min-h-12 whitespace-nowrap rounded-md px-5 text-[15px] font-semibold transition ${x.key === tab.key ? "bg-[color:var(--p-deep)] text-white" : "bg-white text-ink ring-1 ring-black/10"}`}>
              {x.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {plans.length ? (
              <ul className={`grid gap-5 ${plans.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {plans.map((f, i) => (
                  <li key={f.mediaId} className="rounded-lg bg-white p-4 ring-1 ring-line">
                    <button onClick={() => { setZoom({ ids: plans.map((x) => x.mediaId), i }); track("floorplan_view", { project: p.slug, component: f.c.slug }); }}
                      className="group relative block w-full" aria-label={`${f.c.name}, ${f.label}`}>
                      <ResponsiveImage id={f.mediaId} sizes="(min-width:1024px) 30vw, 100vw" fit="contain" className="aspect-[4/5] bg-white" />
                      <span className="absolute bottom-2 right-2 inline-flex h-10 w-10 items-center justify-center rounded-md bg-white text-ink shadow ring-1 ring-black/10 transition group-hover:scale-105"><ZoomIn className="h-5 w-5" aria-hidden="true" /></span>
                    </button>
                    <p className="mt-3 text-[15px] font-semibold text-ink">{f.c.name}, {f.label}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <Placeholder id="PH-03" className="flex min-h-[260px] flex-col items-start justify-center rounded-lg border border-dashed border-[color:var(--p-accent)]/40 bg-white p-8">
                <p className="max-w-md text-[17px] leading-relaxed text-ink">{t.floorPlanPlaceholder}</p>
                {captured
                  ? <p className="mt-4 text-[16px] font-semibold text-ink">{getContent().welcome.plansNote}</p>
                  : <button onClick={(e) => openPrompt({ trigger: "cta_floorplan", projectSlug: p.slug, componentSlug: tab.comps[0].slug, opener: e.currentTarget })}
                  className="mt-5 inline-flex min-h-12 items-center rounded-md bg-cp-green px-6 text-[15px] font-semibold text-white hover:bg-cp-green-hover">{t.askFloorPlans}</button>}
              </Placeholder>
            )}
            <p className="mt-4 text-[14px] leading-relaxed text-muted">{t.floorPlanDisclaimer}</p>
          </div>
          <div className="lg:col-span-4">
            <div className="rounded-lg bg-white p-6 ring-1 ring-line">
              <p className="font-display text-[24px] text-ink">{tab.label}</p>
              {tab.comps.length > 1 && <p className="mt-1 text-[15px] text-muted">{tab.comps.map((c) => c.name).join(" · ")}</p>}
              {rows.length > 0 && (
                <dl className="mt-4 divide-y divide-line text-[15px]">
                  {rows.map((r) => <div key={r.label} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{r.label}</dt><dd className="text-right font-semibold">{r.value}</dd></div>)}
                </dl>
              )}
              {tab.comps[0].unitTypes && <p className="mt-4 text-[15px] text-ink">{t.unitTypes}: {tab.comps[0].unitTypes.join(" · ")}</p>}
              {plans.length > 0 && !captured && (
                <button onClick={(e) => openPrompt({ trigger: "cta_floorplan", projectSlug: p.slug, componentSlug: tab.comps[0].slug, opener: e.currentTarget })}
                  className="mt-6 inline-flex min-h-11 items-center text-[15px] font-semibold text-[color:var(--p-accent)] underline-offset-4 hover:underline">{t.askAbout} {tab.label}</button>
              )}
            </div>
          </div>
        </div>
      </div>
      {zoom && <Lightbox ids={zoom.ids} index={zoom.i} onIndex={(i) => setZoom({ ...zoom, i })} onClose={() => setZoom(null)} zoomable />}
    </section>
  );
}
