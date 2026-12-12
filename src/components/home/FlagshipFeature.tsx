import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { ButtonLink } from "../ui/Button";
import { Reveal } from "../ui/Reveal";

export function FlagshipFeature({ project: p, flip }: { project: PublicProject; flip?: boolean }) {
  const h = getContent().home;
  const { openPrompt } = useInquiry();
  return (
    <section data-theme={p.theme} className="bg-[color:var(--p-tint)] section-y" aria-labelledby={`feature-${p.slug}`}>
      <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <ResponsiveImage id={p.featureMediaId} sizes="(min-width:1024px) 58vw, 100vw" className="aspect-[16/10] rounded-[20px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]" />
        </Reveal>
        <Reveal className="lg:col-span-5" delay={120}>
          <p className="eyebrow text-[color:var(--p-accent)]">{p.locationShort}</p>
          <h2 id={`feature-${p.slug}`} className="mt-3 text-[40px] leading-[1.05] text-ink lg:text-[56px]">{p.name}</h2>
          {p.headline && <p className="mt-2 font-display text-[22px] italic text-[color:var(--p-deep)]">{p.headline}</p>}
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{p.shortDescription}</p>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-black/10 py-6">
            {p.keyFacts.slice(0, 3).map((f) => (
              <div key={f.label}>
                <dt className="sr-only">{f.label}</dt>
                <dd className="numeral text-[30px] leading-none text-[color:var(--p-deep)] lg:text-[36px]">{f.value}</dd>
                <dd className="mt-2 text-[14px] leading-snug text-muted">{f.label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[15px] font-medium text-ink">{p.componentHighlights}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink to={`/projects/${p.slug}`}>{h.featureCta} {p.name}<ArrowRight className="h-4 w-4" aria-hidden="true" /></ButtonLink>
            <button onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug: p.slug, opener: e.currentTarget })}
              className="min-h-12 text-[15.5px] font-semibold text-[color:var(--p-accent)] underline-offset-4 hover:underline">{h.featureLink}</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
