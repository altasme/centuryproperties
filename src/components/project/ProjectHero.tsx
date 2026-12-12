import { ChevronDown } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent, getMedia } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage, MediaLabel } from "../ui/ResponsiveImage";

export function ProjectHero({ project: p }: { project: PublicProject }) {
  const t = getContent();
  const { openPrompt } = useInquiry();
  const hasHomes = p.components.length > 0;
  return (
    <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-[color:var(--p-deep)] text-white" aria-labelledby="project-h1">
      <ResponsiveImage id={p.heroMediaId} priority sizes="100vw" label={false} className="absolute inset-0" imgClassName="hero-zoom" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/5" aria-hidden="true" />
      <div className="container-x relative pb-10 pt-24 lg:pb-14">
        {p.headline && <p className="font-display text-[22px] text-white lg:text-[28px]">{p.headline}</p>}
        <h1 id="project-h1" className="mt-1 max-w-4xl text-[44px] leading-[1.03] sm:text-[58px] lg:text-[76px]">{p.name}</h1>
        <p className="mt-3 text-[16px] font-semibold text-white/95">{p.locationShort}</p>
        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-white/90">{p.tagline}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button onClick={(e) => openPrompt({ trigger: "cta_hero", projectSlug: p.slug, opener: e.currentTarget })}
            className="inline-flex min-h-12 items-center rounded-md bg-cp-green px-7 text-[16px] font-semibold text-white transition-colors hover:bg-cp-green-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40">
            {t.nav.cta}
          </button>
          {hasHomes && (
            <a href="#homes" className="inline-flex min-h-12 items-center gap-2 rounded-md border-2 border-white px-6 text-[16px] font-semibold text-white transition-colors hover:bg-white hover:text-teal">
              {t.project.seeHomes}<ChevronDown className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      {getMedia(p.heroMediaId) && <MediaLabel category={getMedia(p.heroMediaId)!.category} position="bottom-right" />}
    </section>
  );
}
