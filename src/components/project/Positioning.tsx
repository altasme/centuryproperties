import type { PublicProject } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";

// The developer's own positioning lines, shown as attributed quotes and never as our claims.
export function Positioning({ project: p }: { project: PublicProject }) {
  const pos = p.positioning;
  if (!pos) return null;
  return (
    <section className="section-y bg-white" aria-labelledby="positioning-h">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <h2 id="positioning-h" className="text-[34px] leading-[1.1] lg:text-[48px]">{pos.heading}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/80">{pos.lead}</p>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={100}>
          <figure>
            <ul className="divide-y divide-line border-y border-line">
              {pos.items.map((it) => (
                <li key={it.letter} className="flex items-baseline gap-6 py-6 lg:gap-8">
                  <span className="font-display w-10 shrink-0 text-[40px] leading-none text-[color:var(--p-accent)] lg:w-14 lg:text-[52px]" aria-hidden="true">{it.letter}</span>
                  <blockquote className="text-[18px] leading-snug text-ink lg:text-[20px]">{"\u201C"}{it.text}{"\u201D"}</blockquote>
                </li>
              ))}
            </ul>
            <figcaption className="mt-4 text-[14px] text-muted">{pos.attribution}</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
