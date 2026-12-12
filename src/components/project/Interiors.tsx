import type { PublicProject } from "../../content/getContent";
import { getMedia } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function Interiors({ project: p }: { project: PublicProject }) {
  const i = p.interiors;
  if (!i || !i.mediaIds.length) return null;
  return (
    <section className="section-y" aria-labelledby="interiors-h">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <h2 id="interiors-h" className="text-[32px] leading-[1.1] lg:text-[44px]">{i.heading}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">{i.body}</p>
        </Reveal>
        <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {i.mediaIds.map((id, k) => (
            <Reveal as="li" key={id} delay={k * 60} className="w-[82%] shrink-0 snap-start md:w-auto">
              <figure>
                <ResponsiveImage id={id} sizes="(min-width:768px) 33vw, 82vw" className="aspect-[4/3] rounded-[16px]" label="top-left" />
                <figcaption className="mt-3 text-[14px] leading-snug text-muted">{getMedia(id)?.caption}</figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
