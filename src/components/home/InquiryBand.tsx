import { getContent } from "../../content/getContent";
import { InlineInquiry } from "../inquiry/InlineInquiry";
import { Reveal } from "../ui/Reveal";

export function InquiryBand() {
  const c = getContent();
  const b = c.home.band;
  const g = c.prompt.general;
  return (
    <section id="enquire" className="bg-teal text-white" aria-labelledby="band-h">
      <Reveal className="container-x section-y grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="band-h" className="text-[36px] leading-tight text-white lg:text-[48px]">{b.heading}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/85">{b.body}</p>
        </div>
        <div className="lg:col-span-7">
          <InlineInquiry trigger="home_band" projectSlug={null} heading={g.heading} body={g.body} submitLabel={b.button} />
        </div>
      </Reveal>
    </section>
  );
}
