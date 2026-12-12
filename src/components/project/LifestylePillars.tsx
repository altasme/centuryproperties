import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { Chip } from "../ui/Chip";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function LifestylePillars({ project: p }: { project: PublicProject }) {
  if (!p.pillars.length) return null;
  const t = getContent().project;
  return (
    <section className="section-y bg-[color:var(--p-deep)] text-white" aria-labelledby="pillars-h">
      <div className="container-x">
        <Reveal><h2 id="pillars-h" className="max-w-2xl text-[34px] leading-[1.1] lg:text-[48px]">{t.pillarsHeading}</h2></Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-6">
          {p.pillars.map((pl, i) => (
            <Reveal as="li" key={pl.key} delay={i * 80} className="flex flex-col">
              <ResponsiveImage id={pl.mediaId} sizes="(min-width:1024px) 25vw, 50vw" className="aspect-[3/4] rounded-[16px]" label="top-left" />
              <div className="mt-4 flex items-center gap-2">
                <p className="font-display text-[28px] uppercase tracking-[0.04em] lg:text-[34px]">{pl.title}</p>
              </div>
              <Chip tone={pl.key === "shop" ? "neutral" : "onDark"} className="mt-2 self-start">{pl.chip}</Chip>
              <p className="mt-3 text-[15.5px] leading-relaxed text-white/90">{pl.body}</p>
              <p className="mt-2 text-[14px] leading-snug text-white/70">{pl.ownershipNote}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
