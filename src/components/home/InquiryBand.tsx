import { getContent } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { Reveal } from "../ui/Reveal";

export function InquiryBand() {
  const b = getContent().home.band;
  const { openPrompt } = useInquiry();
  return (
    <section className="relative overflow-hidden bg-cp-green-deep text-white" aria-labelledby="band-h">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-brass/30" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-brass/20" aria-hidden="true" />
      <Reveal className="container-x section-y relative text-center">
        <div className="mx-auto mb-8 h-px w-12 bg-brass" aria-hidden="true" />
        <h2 id="band-h" className="mx-auto max-w-2xl text-[36px] leading-tight lg:text-[52px]">{b.heading}</h2>
        <p className="mx-auto mt-5 max-w-xl text-[17px] text-white/85">{b.body}</p>
        <button onClick={(e) => openPrompt({ trigger: "home_band", projectSlug: null, opener: e.currentTarget })}
          className="mt-9 inline-flex min-h-12 items-center rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition hover:bg-stone focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-cp-green-deep">
          {b.button}
        </button>
      </Reveal>
    </section>
  );
}
