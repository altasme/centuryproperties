import { Link } from "react-router-dom";
import { getContent } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";

export function Intro() {
  const h = getContent().home;
  return (
    <section className="section-y">
      <Reveal className="container-x mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-8 h-px w-12 bg-brass-ink" aria-hidden="true" />
        <p className="font-display text-[24px] leading-snug text-ink sm:text-[30px] lg:text-[34px]">{h.intro}</p>
        <Link to="/about" className="mt-7 inline-block text-[15px] font-semibold text-cp-green underline-offset-4 hover:underline">{h.introLink}</Link>
      </Reveal>
    </section>
  );
}
