import { ChevronDown } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent, getProject, fill } from "../../content/getContent";
import { InlineInquiry } from "../inquiry/InlineInquiry";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { useVisitor } from "../../lib/inquiry/useVisitor";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function ProjectHero({ project: p }: { project: PublicProject }) {
  const t = getContent();
  const { openPrompt } = useInquiry();
  const visitor = useVisitor();
  const hasHomes = p.components.length > 0;
  const variant = p.promptVariant === "visit" ? t.prompt.visit : t.prompt.details;
  const vars = { projectName: p.name };
  return (
    <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-[color:var(--p-deep)] text-white" aria-labelledby="project-h1">
      <ResponsiveImage id={p.heroMediaId} priority sizes="100vw" className="absolute inset-0" imgClassName="hero-zoom" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/5" aria-hidden="true" />
      <div className="container-x relative grid items-end gap-8 pb-10 pt-24 lg:grid-cols-12 lg:gap-12 lg:pb-14 lg:pt-28">
        <div className="lg:col-span-8">
          {p.headline && <p className="font-display text-[22px] text-white lg:text-[28px]">{p.headline}</p>}
          <h1 id="project-h1" className="mt-1 max-w-4xl text-[44px] leading-[1.03] sm:text-[58px] lg:text-[72px]">{p.name}</h1>
          <p className="mt-3 text-[16px] font-semibold text-white/95">{p.locationShort}</p>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-white/90">{p.tagline}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3 lg:hidden">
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
          {hasHomes && (
            <a href="#homes" className="mt-7 hidden min-h-12 items-center gap-2 rounded-md border-2 border-white px-6 text-[16px] font-semibold text-white transition-colors hover:bg-white hover:text-teal lg:inline-flex">
              {t.project.seeHomes}<ChevronDown className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          {visitor ? (
            <div className="rounded-lg bg-white p-6 text-ink shadow-[0_18px_50px_rgba(0,0,0,0.28)]">
              <p className="font-display text-[24px] leading-tight">{fill(t.welcome.heading, { firstName: visitor.firstName })}</p>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{fill(t.welcome.body, { projectName: (visitor.projectSlug && getProject(visitor.projectSlug)?.name) || p.name })}</p>
            </div>
          ) : (
            <InlineInquiry trigger="cta_hero" projectSlug={p.slug} projectName={p.name}
              heading={fill(variant.heading, vars)} body={fill(variant.body, vars)} submitLabel={variant.button} compact />
          )}
        </div>
      </div>
    </section>
  );
}
