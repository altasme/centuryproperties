import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getContent, getFlagships } from "../../content/getContent";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function DiptychHero() {
  const h = getContent().home;
  const [a, b] = getFlagships();
  const [hover, setHover] = useState<0 | 1 | null>(null);
  if (!a || !b) return null;
  const panels = [a, b];
  const basis = (i: 0 | 1) => (hover === null ? "50%" : hover === i ? "58%" : "42%");

  return (
    <section aria-labelledby="home-h1" className="relative bg-cp-green-deep text-white">
      {/* Headline: over the seam on desktop, above the stacked cards on mobile */}
      <div className="relative z-10 px-5 pb-8 pt-10 text-center lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-[38%] lg:-translate-y-1/2 lg:p-0">
        <div className="mx-auto max-w-[44rem] lg:rounded-[32px] lg:bg-[radial-gradient(closest-side,rgba(4,30,26,0.86),rgba(4,30,26,0.6)_62%,transparent)] lg:px-16 lg:py-14">
          <p className="hero-eyebrow text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">{h.eyebrow}</p>
          <h1 id="home-h1" className="mt-4 [text-shadow:0_2px_18px_rgba(0,0,0,0.55)] text-[40px] leading-[1.04] sm:text-[52px] lg:text-[72px]">{h.heading}</h1>
          <p className="mx-auto mt-5 max-w-xl text-[17px] font-medium leading-relaxed text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.7)] lg:text-[20px]">{h.support}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 px-3 pb-3 lg:h-[calc(100svh-var(--header-h))] lg:min-h-[620px] lg:flex-row lg:gap-0 lg:p-0" onMouseLeave={() => setHover(null)}>
        {panels.map((p, i) => (
          <Link
            key={p.slug}
            to={`/projects/${p.slug}`}
            data-theme={p.theme}
            onMouseEnter={() => setHover(i as 0 | 1)}
            onFocus={() => setHover(i as 0 | 1)}
            className="group relative block h-[46vh] min-h-[320px] overflow-hidden rounded-2xl lg:h-full lg:rounded-none lg:transition-[flex-basis] lg:duration-[600ms] lg:ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:!basis-1/2"
            style={{ flexBasis: basis(i as 0 | 1) }}
          >
            <ResponsiveImage id={p.heroMediaId} priority sizes="(min-width:1024px) 60vw, 100vw" label labelClass={i === 0 ? "right-3 top-3 lg:top-auto lg:bottom-4 lg:right-4" : "right-3 top-3 lg:right-auto lg:top-auto lg:bottom-4 lg:left-4"}
              className="absolute inset-0" imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" aria-hidden="true" />
            <div className={`absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-12 ${i === 1 ? "lg:text-right" : ""}`}>
              <p className="hero-eyebrow text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">{p.locationShort}</p>
              <p className="mt-2 font-display text-[34px] leading-none sm:text-[42px] lg:text-[52px]">{p.name}</p>
              <span className={`mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-white/95 px-5 text-[15px] font-semibold text-ink transition group-hover:bg-white ${i === 1 ? "lg:flex-row-reverse" : ""}`}>
                {h.explore} {p.name}
                <ArrowRight className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${i === 1 ? "lg:rotate-180 lg:group-hover:-translate-x-0.5" : ""}`} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
