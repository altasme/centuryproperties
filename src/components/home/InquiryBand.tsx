import { Link } from "react-router-dom";
import { getContent, getFlagships, fill } from "../../content/getContent";
import { useVisitor, useCaptured } from "../../lib/inquiry/useVisitor";
import { InlineInquiry } from "../inquiry/InlineInquiry";
import { Reveal } from "../ui/Reveal";

export function InquiryBand() {
  const c = getContent();
  const b = c.home.band;
  const g = c.prompt.general;
  const captured = useCaptured();
  const visitor = useVisitor();
  const w = c.welcome;
  return (
    <section id="enquire" className="bg-teal text-white" aria-labelledby="band-h">
      <Reveal className="container-x section-y grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {captured ? (
          <div className="lg:col-span-9">
            <h2 id="band-h" className="text-[36px] leading-tight text-white lg:text-[48px]">{visitor ? fill(w.bandHeading, { firstName: visitor.firstName }) : b.heading}</h2>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/85">{w.bandBody}</p>
            <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
              {getFlagships().map((p) => (
                <Link key={p.slug} to={`/projects/${p.slug}`} className="inline-flex min-h-11 items-center text-[17px] font-semibold text-white underline underline-offset-4 hover:text-white/80">{fill(w.bandLink, { projectName: p.name })}</Link>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="lg:col-span-5">
              <h2 id="band-h" className="text-[36px] leading-tight text-white lg:text-[48px]">{b.heading}</h2>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/85">{b.body}</p>
            </div>
            <div className="lg:col-span-7">
              <InlineInquiry trigger="home_band" projectSlug={null} heading={g.heading} body={g.body} submitLabel={b.button} />
            </div>
          </>
        )}
      </Reveal>
    </section>
  );
}
