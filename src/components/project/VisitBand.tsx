import { MapPin } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent, fill } from "../../content/getContent";
import { useVisitor, useCaptured } from "../../lib/inquiry/useVisitor";
import { ContactChannels } from "../inquiry/ContactChannels";
import { InlineInquiry } from "../inquiry/InlineInquiry";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Reveal } from "../ui/Reveal";

export function VisitBand({ project: p }: { project: PublicProject }) {
  const t = getContent();
  const variant = p.promptVariant === "visit" ? t.prompt.visit : t.prompt.details;
  const vars = { projectName: p.name };
  const captured = useCaptured();
  const visitor = useVisitor();
  return (
    <section id="visit" className="relative overflow-hidden bg-[color:var(--p-deep)] text-white" aria-labelledby="visit-h">
      <ResponsiveImage id={p.visit.mediaId} sizes="100vw" className="absolute inset-0 opacity-30" />
      <div className="absolute inset-0 bg-[color:var(--p-deep)]/80" aria-hidden="true" />
      <Reveal className="container-x section-y relative grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="visit-h" className="text-[34px] leading-tight text-white lg:text-[46px]">{p.visit.heading}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/90">{p.visit.body}</p>
          {p.visit.place && <p className="mt-5 inline-flex items-start gap-2 text-[15.5px] text-white/90"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{p.visit.place}</p>}
        </div>
        <div className="lg:col-span-7">
          {captured ? (
            <div className="max-w-xl lg:ml-auto">
              <p className="font-display text-[30px] leading-tight text-white lg:text-[40px]">
                {visitor ? `${visitor.firstName}, ` : ""}{t.welcome.visitNote.charAt(0).toLowerCase() + t.welcome.visitNote.slice(1)}
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-white/90">{t.welcome.visitReach}</p>
              <div className="mt-6"><ContactChannels variant="dark" projectSlug={p.slug} /></div>
              {p.visit.place && (
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.visit.place)}`} target="_blank" rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-11 items-center gap-2 text-[16px] font-semibold text-white underline underline-offset-4 hover:text-white/80">
                  <MapPin className="h-4 w-4" aria-hidden="true" />{t.contact.openMaps}
                </a>
              )}
            </div>
          ) : (
            <InlineInquiry trigger="cta_visit" projectSlug={p.slug} projectName={p.name}
              heading={fill(variant.heading, vars)} body={fill(variant.body, vars)} submitLabel={variant.button} />
          )}
        </div>
      </Reveal>
    </section>
  );
}
