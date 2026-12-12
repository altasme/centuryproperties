import { Link } from "react-router-dom";
import { getContent } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";

export function Intro() {
  const h = getContent().home;
  return (
    <section className="section-y">
      <Reveal className="container-x max-w-4xl">
        <p className="font-display text-[26px] leading-snug text-teal sm:text-[32px] lg:text-[36px] [text-wrap:balance]">{h.intro}</p>
        <div className="mt-5">
          <Link to="/about" className="inline-flex min-h-11 items-center text-[16px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{h.introLink}</Link>
        </div>
      </Reveal>
    </section>
  );
}
