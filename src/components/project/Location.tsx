import { MapPin, ExternalLink } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Placeholder } from "../ui/Placeholder";

export function Location({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const l = p.location;
  const groups = [...new Set(l.travelTimes.map((x) => x.group ?? ""))];
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;
  return (
    <section id="location" className="section-y bg-stone" aria-labelledby="location-h">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow text-[color:var(--p-accent)]">{t.sectionNav.location}</p>
          <h2 id="location-h" className="mt-3 text-[34px] leading-[1.1] lg:text-[44px]">{l.heading}</h2>
          <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-ink/80">{l.body.map((b) => <p key={b.slice(0, 20)}>{b}</p>)}</div>
          <p className="mt-6 flex gap-2.5 text-[15px] text-ink"><MapPin className="mt-1 h-4 w-4 shrink-0 text-[color:var(--p-accent)]" aria-hidden="true" />{p.locationText}</p>
          <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/80 px-5 text-[15px] font-semibold text-ink transition hover:bg-white">
            {t.openMaps}<ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          {l.mapMediaId
            ? <ResponsiveImage id={l.mapMediaId} sizes="(min-width:1024px) 40vw, 100vw" fit="contain" className="mt-8 aspect-square rounded-[18px] bg-white ring-1 ring-black/8" label={false} />
            : <Placeholder id="PH-06" />}
        </Reveal>
        <Reveal className="lg:col-span-7" delay={100}>
          <div className="rounded-[20px] bg-white p-6 ring-1 ring-black/8 lg:p-8">
            {groups.map((g) => (
              <div key={g} className="mb-7 last:mb-0">
                {g && <h3 className="eyebrow mb-3 text-[color:var(--p-accent)] !font-sans">{g}</h3>}
                <ul className="divide-y divide-black/8">
                  {l.travelTimes.filter((x) => (x.group ?? "") === g).map((x) => (
                    <li key={x.destination} className="flex items-baseline justify-between gap-4 py-2.5 text-[15.5px]">
                      <span className="text-ink">{x.destination}</span>
                      <span className="shrink-0 font-semibold text-[color:var(--p-deep)]">{x.estimate}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-6 border-t border-black/10 pt-4 text-[14px] text-muted">{l.travelNote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
