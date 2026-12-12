import { Chip } from "../ui/Chip";
import { Reveal } from "../ui/Reveal";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function FeatureBlock({ block, flip, id }: { block: { heading: string; body: string; points: string[]; mediaId: string | null; status?: string | null } | null; flip?: boolean; id?: string }) {
  if (!block) return null;
  return (
    <section id={id} className="section-y" aria-label={block.heading}>
      <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className={`lg:col-span-6 ${flip ? "lg:order-2" : ""}`}>
          <ResponsiveImage id={block.mediaId} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-lg" />
        </Reveal>
        <Reveal className="lg:col-span-6" delay={100}>
          {block.status && <div className="mb-3"><Chip tone="upcoming">{block.status}</Chip></div>}
          <h2 className="text-[32px] leading-[1.1] lg:text-[44px]">{block.heading}</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{block.body}</p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {block.points.map((pt) => (
              <li key={pt} className="flex items-start gap-3 rounded-md bg-[color:var(--p-tint)] px-4 py-3.5 text-[15px] font-medium text-ink">
                <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--p-accent)]" aria-hidden="true" />{pt}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
