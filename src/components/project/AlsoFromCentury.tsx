import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent, getFlagships } from "../../content/getContent";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Reveal } from "../ui/Reveal";

export function AlsoFromCentury({ current }: { current: string }) {
  const t = getContent();
  const other = getFlagships().find((p) => p.slug !== current) as PublicProject | undefined;
  if (!other) return null;
  return (
    <section className="section-y" data-theme={other.theme} aria-labelledby="also-h">
      <div className="container-x">
        <h2 id="also-h" className="text-[15px] font-semibold text-teal">{t.project.alsoHeading}</h2>
        <Reveal>
          <Link to={`/projects/${other.slug}`} className="group relative mt-6 block overflow-hidden rounded-lg">
            <ResponsiveImage id={other.heroMediaId} sizes="(min-width:1280px) 1200px, 100vw" className="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.03]" label="top-left" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/5" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
              <p className="text-[15px] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]">{other.locationShort}</p>
              <p className="mt-2 font-display text-[40px] leading-none lg:text-[64px]">{other.name}</p>
              <p className="mt-3 max-w-xl text-[16px] text-white/90">{other.tagline}</p>
              <span className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-6 text-[15px] font-semibold text-ink">
                {t.home.explore} {other.name}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
