import { useMemo, useState } from "react";
import type { PublicProject } from "../../content/getContent";
import { getContent, getMedia } from "../../content/getContent";
import { track } from "../../lib/analytics";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Reveal } from "../ui/Reveal";
import { Lightbox } from "./Lightbox";

const FILTER_ORDER = ["aerial", "exterior_render", "interior_render", "actual_photo", "amenity", "masterplan"];

export function Gallery({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const all = useMemo(() => p.galleryMediaIds.filter((id) => getMedia(id)), [p.galleryMediaIds]);
  const [filter, setFilter] = useState<string>("all");
  const [limit, setLimit] = useState(12);
  const [open, setOpen] = useState<number | null>(null);
  if (all.length < 3) return null; // PH-01: hide the section below 3 approved images
  const cats = FILTER_ORDER.filter((c) => all.some((id) => getMedia(id)!.category === c));
  const list = filter === "all" ? all : all.filter((id) => getMedia(id)!.category === filter);
  const shown = list.slice(0, limit);

  return (
    <section id="gallery" className="section-y" aria-labelledby="gallery-h">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow text-[color:var(--p-accent)]">{t.sectionNav.gallery}</p>
            <h2 id="gallery-h" className="mt-3 text-[34px] leading-[1.1] lg:text-[48px]">{p.name}</h2>
          </Reveal>
          <div className="no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto pb-1" role="group" aria-label={t.sectionNav.gallery}>
            {["all", ...cats].map((c) => (
              <button key={c} onClick={() => { setFilter(c); setLimit(12); }} aria-pressed={filter === c}
                className={`min-h-11 whitespace-nowrap rounded-full px-4 text-[14.5px] font-semibold transition ${filter === c ? "bg-[color:var(--p-deep)] text-white" : "bg-[color:var(--p-tint)] text-ink hover:ring-1 hover:ring-[color:var(--p-accent)]"}`}>
                {c === "all" ? t.galleryAll : t.galleryFilters[c] ?? c}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-10 columns-2 gap-3 lg:columns-3 lg:gap-4">
          {shown.map((id) => {
            const m = getMedia(id)!;
            return (
              <li key={id} className="mb-3 break-inside-avoid lg:mb-4">
                <button onClick={() => { setOpen(list.indexOf(id)); track("gallery_open", { project: p.slug, category: m.category }); }}
                  className="group block w-full overflow-hidden rounded-[14px] focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)]" aria-label={m.alt}>
                  <ResponsiveImage id={id} sizes="(min-width:1024px) 33vw, 50vw" style={{ aspectRatio: `${m.width} / ${m.height}` }} imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" label="top-left" />
                </button>
              </li>
            );
          })}
        </ul>
        {list.length > limit && (
          <div className="mt-8 text-center">
            <button onClick={() => setLimit((l) => l + 12)} className="inline-flex min-h-12 items-center rounded-full border border-ink/80 px-6 text-[15px] font-semibold">{t.showMore}</button>
          </div>
        )}
      </div>
      {open !== null && <Lightbox ids={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
