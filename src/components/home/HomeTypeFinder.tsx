import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getContent, getFlagships } from "../../content/getContent";
import type { ComponentType } from "../../content/types";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Reveal } from "../ui/Reveal";

const ORDER: ComponentType[] = ["tower", "midrise", "townvilla", "single_attached", "single_detached"];

export function HomeTypeFinder() {
  const h = getContent().home;
  const tiles = ORDER.map((type) => {
    const items = getFlagships().flatMap((p) => p.components.filter((c) => c.componentType === type).map((c) => ({ p, c })));
    if (!items.length) return null;
    const first = items.find((x) => x.c.coverMediaId) ?? items[0];
    const names = [...new Set(items.map(({ p, c }) => (c.groupLabel ? p.name : c.name === p.name ? p.name : `${c.name}, ${p.name}`)))];
    return { type, name: h.typeNames[type], names, href: `/projects/${first.p.slug}#${first.c.anchor}`, media: first.c.coverMediaId ?? first.p.thumbMediaId, theme: first.p.theme };
  }).filter((t): t is NonNullable<typeof t> => !!t);
  if (!tiles.length) return null;

  return (
    <section className="section-y" aria-labelledby="type-finder">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <h2 id="type-finder" className="text-[34px] leading-tight lg:text-[46px]">{h.typeFinderHeading}</h2>
          <p className="mt-4 text-[17px] text-muted">{h.typeFinderIntro}</p>
        </Reveal>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {tiles.map((t, i) => (
            <Reveal as="li" key={t.type} delay={i * 70}>
              <Link to={t.href} data-theme={t.theme} className="group block h-full overflow-hidden rounded-[18px] bg-stone ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.4)]">
                <ResponsiveImage id={t.media} sizes="(min-width:1024px) 20vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/5]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" label="top-left" />
                <div className="flex items-start justify-between gap-3 p-5">
                  <div>
                    <p className="font-display text-[21px] leading-tight text-ink">{t.name}</p>
                    <p className="mt-1.5 text-[14px] text-muted">{t.names.join(" · ")}</p>
                  </div>
                  <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[color:var(--p-accent)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
