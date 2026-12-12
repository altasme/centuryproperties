import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getContent, getFlagships } from "../../content/getContent";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function DiptychHero() {
  const h = getContent().home;
  const [a, b] = getFlagships();
  if (!a || !b) return null;
  return (
    <section aria-labelledby="home-h1" className="bg-white">
      <div className="container-x grid gap-4 pb-6 pt-7 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-10 lg:pt-12">
        <h1 id="home-h1" className="text-[40px] leading-[1.05] sm:text-[52px] lg:col-span-7 lg:text-[68px]">{h.heading}</h1>
        <p className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:pb-2 lg:text-[18px]">{h.support}</p>
      </div>
      <div className="grid gap-px bg-line lg:grid-cols-2">
        {[a, b].map((p, i) => (
          <Link key={p.slug} to={`/projects/${p.slug}`} data-theme={p.theme}
            className="group relative block h-[50svh] min-h-[320px] overflow-hidden bg-teal text-white lg:h-[54svh] lg:min-h-[440px]">
            <ResponsiveImage id={p.heroMediaId} priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw" label labelClass="right-3 top-3"
              className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/5" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
              <p className="text-[15px] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]">{p.locationShort}</p>
              <p className="mt-1 font-display text-[38px] leading-none sm:text-[46px] lg:text-[54px]">{p.name}</p>
              <p className="mt-3 max-w-md text-[16px] leading-snug text-white/90">{p.componentHighlights}</p>
              <span className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-5 text-[16px] font-semibold text-teal transition-colors group-hover:bg-stone">
                {h.explore} {p.name}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
