import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { Chip } from "../ui/Chip";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function Overview({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  return (
    <section id="overview" className="section-y" aria-labelledby="overview-h">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow text-[color:var(--p-accent)]">{t.sectionNav.overview}</p>
          <h2 id="overview-h" className="mt-3 text-[34px] leading-[1.1] lg:text-[48px]">{p.overviewHeading}</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.projectStatus && <Chip tone="accent">{p.projectStatus}</Chip>}
            {p.developmentSize && <Chip>{p.developmentSize}</Chip>}
            <Chip>{p.category}</Chip>
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={100}>
          <div className="space-y-5 text-[17px] leading-[1.75] text-ink/85">
            {p.overview.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
          </div>
          <p className="mt-8 border-t border-black/10 pt-5 text-[14.5px] text-muted">{p.developerLine}</p>
        </Reveal>
      </div>
      {p.amenities.highlightMediaIds[0] && (
        <Reveal className="container-x mt-14">
          <ResponsiveImage id={p.featureMediaId} sizes="(min-width:1280px) 1200px, 100vw" className="aspect-[16/9] rounded-[20px] lg:aspect-[21/9]" />
        </Reveal>
      )}
    </section>
  );
}
