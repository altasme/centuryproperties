import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { useCaptured } from "../../lib/inquiry/useVisitor";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { ButtonLink } from "../ui/Button";
import { Reveal } from "../ui/Reveal";

export function FlagshipFeature({ project: p, flip }: { project: PublicProject; flip?: boolean }) {
  const h = getContent().home;
  const { openPrompt } = useInquiry();
  const captured = useCaptured();
  const rows: Array<[string, string]> = p.keyFacts.slice(0, 4).map((f) => [f.label, f.value]);
  return (
    <section data-theme={p.theme} className={`${flip ? "bg-white" : "bg-stone"} section-y`} aria-labelledby={`feature-${p.slug}`}>
      <div className="container-x grid items-stretch gap-8 lg:grid-cols-12 lg:gap-14">
        <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <ResponsiveImage id={p.featureMediaId} sizes="(min-width:1024px) 58vw, 100vw" className="aspect-[16/10] rounded-lg lg:aspect-auto lg:h-full lg:min-h-[440px]" />
        </Reveal>
        <Reveal className="lg:col-span-5 lg:self-center" delay={100}>
          <h2 id={`feature-${p.slug}`} className="text-[38px] leading-[1.05] lg:text-[52px]">{p.name}</h2>
          <p className="mt-2 text-[16px] font-semibold text-[color:var(--p-accent)]">{p.locationShort}</p>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{p.shortDescription}</p>
          <dl className="mt-6 divide-y divide-line border-y border-line text-[15.5px]">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[15.5px] text-ink">{p.componentHighlights}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink to={`/projects/${p.slug}`}>{h.featureCta} {p.name}<ArrowRight className="h-4 w-4" aria-hidden="true" /></ButtonLink>
            {!captured && <button onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug: p.slug, opener: e.currentTarget })}
              className="min-h-12 text-[16px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{h.featureLink}</button>}
          </div>
          <Link to={`/projects/${p.slug}`} className="sr-only">{p.name}</Link>
        </Reveal>
      </div>
    </section>
  );
}
