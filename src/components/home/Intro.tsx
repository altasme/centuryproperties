import { Link } from "react-router-dom";
import { getContent } from "../../content/getContent";
import { Reveal } from "../ui/Reveal";

export function Intro() {
  const h = getContent().home;
  return (
    <section className="section-y">
      <Reveal className="container-x grid gap-6 lg:grid-cols-12">
        <p className="font-display text-[26px] leading-snug text-teal sm:text-[32px] lg:col-span-8 lg:text-[38px]">{h.intro}</p>
        <div className="lg:col-span-4 lg:self-end lg:text-right">
          <Link to="/about" className="inline-flex min-h-11 items-center text-[16px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{h.introLink}</Link>
        </div>
      </Reveal>
    </section>
  );
}
