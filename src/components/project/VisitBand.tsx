import { MapPin } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { Reveal } from "../ui/Reveal";

export function VisitBand({ project: p }: { project: PublicProject }) {
  const t = getContent();
  const { openPrompt } = useInquiry();
  return (
    <section id="visit" className="relative overflow-hidden bg-[color:var(--p-deep)] text-white" aria-labelledby="visit-h">
      <ResponsiveImage id={p.visit.mediaId} sizes="100vw" label={false} className="absolute inset-0 opacity-35" />
      <div className="absolute inset-0 bg-[color:var(--p-deep)]/70" aria-hidden="true" />
      <Reveal className="container-x section-y relative text-center">
        <h2 id="visit-h" className="mx-auto max-w-3xl text-[36px] leading-tight lg:text-[56px]">{p.visit.heading}</h2>
        <p className="mx-auto mt-5 max-w-xl text-[17px] text-white/90">{p.visit.body}</p>
        {p.visit.place && <p className="mt-4 inline-flex items-center gap-2 text-[15px] text-white/85"><MapPin className="h-4 w-4" aria-hidden="true" />{p.visit.place}</p>}
        <div className="mt-9">
          <button onClick={(e) => openPrompt({ trigger: "cta_visit", projectSlug: p.slug, opener: e.currentTarget })}
            className="inline-flex min-h-12 items-center rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition hover:bg-stone focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent">
            {t.nav.cta}
          </button>
        </div>
      </Reveal>
    </section>
  );
}
