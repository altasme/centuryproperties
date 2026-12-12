import { ChevronDown } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent, getMedia } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage, MediaLabel } from "../ui/ResponsiveImage";

export function ProjectHero({ project: p }: { project: PublicProject }) {
  const t = getContent();
  const { openPrompt } = useInquiry();
  return (
    <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-[color:var(--p-deep)] text-white lg:min-h-[100svh]" aria-labelledby="project-h1">
      <ResponsiveImage id={p.heroMediaId} priority sizes="100vw" label={false} className="absolute inset-0" imgClassName="hero-zoom" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0)_30%,rgba(0,0,0,0)_45%,color-mix(in_srgb,var(--p-deep)_88%,transparent)_100%)]" aria-hidden="true" />
      <div className="container-x relative pb-14 pt-[calc(var(--header-h)+48px)] lg:pb-20">
        <p className="eyebrow text-white/85">{p.locationShort}</p>
        {p.headline && <p className="mt-4 font-display text-[22px] italic text-white/95 lg:text-[28px]">{p.headline}</p>}
        <h1 id="project-h1" className="mt-2 max-w-4xl text-[46px] leading-[1.02] sm:text-[60px] lg:text-[84px]">{p.name}</h1>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/90 lg:text-[19px]">{p.tagline}</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button onClick={(e) => openPrompt({ trigger: "cta_hero", projectSlug: p.slug, opener: e.currentTarget })}
            className="inline-flex min-h-12 items-center rounded-full bg-cp-green px-7 text-[16px] font-semibold text-white ring-1 ring-white/20 transition hover:bg-cp-green-deep focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent">
            {t.nav.cta}
          </button>
          <a href="#homes" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/70 px-6 text-[16px] font-semibold text-white transition hover:bg-white/10">
            {t.project.seeHomes}<ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
      {getMedia(p.heroMediaId) && <MediaLabel category={getMedia(p.heroMediaId)!.category} position="bottom-right" />}
    </section>
  );
}
