import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import type { Amenity } from "../../content/types";
import { Chip } from "../ui/Chip";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";

function StatusChip({ a }: { a: Amenity }) {
  const t = getContent().project.statusChips;
  if (!a.availabilityStatus) return null;
  const tone = a.availabilityStatus === "available" ? "available" : a.availabilityStatus === "upcoming" ? "upcoming" : "planned";
  return <Chip tone={tone}>{t[a.availabilityStatus]}</Chip>;
}

export function Amenities({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const { items, groups } = p.amenities;
  if (!items.length) return null;
  const hasUpcoming = items.some((a) => a.availabilityStatus === "upcoming");
  const hasPlanned = items.some((a) => a.availabilityStatus === "phase_dependent");

  return (
    <section id="amenities" className="section-y" aria-labelledby="amenities-h">
      <div className="container-x">
        <Reveal className="max-w-3xl">
          <h2 id="amenities-h" className="text-[34px] leading-[1.1] lg:text-[48px]">{p.amenities.heading}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">{p.amenities.intro}</p>
          {hasPlanned && !hasUpcoming && <p className="mt-3 text-[14.5px] text-muted">{t.plannedNote}</p>}
        </Reveal>

        <div className="mt-12 space-y-16">
          {groups.map((g) => {
            const list = items.filter((a) => a.category === g.category);
            if (!list.length) return null;
            const withImg = list.filter((a) => a.mediaId);
            const plain = list.filter((a) => !a.mediaId);
            return (
              <div key={g.category}>
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
                  <h3 className="text-[26px] lg:text-[30px]">{g.category}</h3>
                  {g.intro ? <p className="text-[15px] text-muted">{g.intro}</p> : list.some((a) => a.availabilityStatus === "upcoming") ? <p className="text-[15px] text-muted">{t.upcomingNote}</p> : null}
                </div>
                {withImg.length > 0 && (
                  <ul className={`mt-6 grid gap-5 sm:grid-cols-2 ${withImg.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
                    {withImg.map((a, i) => {
                      const featured = withImg.length % 2 === 1 && withImg.length % 3 !== 0 && i === 0;
                      return (
                        <Reveal as="li" key={a.id} delay={i * 60} className={`overflow-hidden rounded-lg bg-white ring-1 ring-line ${featured ? "sm:col-span-2 lg:grid lg:grid-cols-5" : ""}`}>
                          <ResponsiveImage id={a.mediaId} sizes={featured ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} className={featured ? "aspect-[3/2] lg:col-span-3 lg:aspect-auto lg:h-[360px]" : "aspect-[3/2]"} />
                          <div className={`p-5 ${featured ? "lg:col-span-2 lg:flex lg:flex-col lg:justify-center lg:p-8" : ""}`}>
                            <div className="flex items-start justify-between gap-3">
                              <p className={`font-display leading-tight text-ink ${featured ? "text-[26px] lg:text-[30px]" : "text-[21px]"}`}>{a.name}</p>
                              <StatusChip a={a} />
                            </div>
                            {a.description && <p className={`mt-2 leading-relaxed text-muted ${featured ? "text-[16px]" : "text-[14.5px]"}`}>{a.description}</p>}
                          </div>
                        </Reveal>
                      );
                    })}
                  </ul>
                )}
                {plain.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2.5">
                    {plain.map((a) => (
                      <li key={a.id} className="inline-flex items-center gap-2 rounded-full bg-[color:var(--p-tint)] py-2 pl-4 pr-2 text-[15px] font-medium text-ink">
                        {a.name}{a.description ? <span className="font-normal text-muted">, {a.description}</span> : null}
                        {a.availabilityStatus ? <StatusChip a={a} /> : <span className="pr-2" />}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {p.amenities.highlightMediaIds.length > 0 && (
          <div className={`mt-14 grid gap-5 ${p.amenities.highlightMediaIds.length > 1 ? "md:grid-cols-2" : ""}`}>
            {p.amenities.highlightMediaIds.map((id) => (
              <Reveal key={id}><ResponsiveImage id={id} sizes="(min-width:768px) 50vw, 100vw" className={`rounded-lg ${p.amenities.highlightMediaIds.length > 1 ? "aspect-[4/3]" : "aspect-[16/9] lg:aspect-[21/9]"}`} /></Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
