import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getContent, getFlagships } from "../content/getContent";
import { Seo } from "../lib/seo";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { Reveal } from "../components/ui/Reveal";
import { InquiryBand } from "../components/home/InquiryBand";

export default function About() {
  const t = getContent();
  const a = t.about;
  const projects = getFlagships();
  return (
    <>
      <Seo title={`${a.heading} | ${t.seo.siteName}`} description={a.intro[0]} path="/about" />

      <section className="bg-white">
        <div className="container-x grid gap-8 pb-10 pt-12 lg:grid-cols-12 lg:gap-16 lg:pb-14 lg:pt-20">
          <h1 className="text-[44px] leading-[1.04] lg:col-span-7 lg:text-[72px]">{a.heading}</h1>
          <p className="text-[19px] leading-relaxed text-muted lg:col-span-5 lg:self-end lg:pb-3 lg:text-[21px]">{a.lede}</p>
        </div>
        <div className="container-x">
          <ResponsiveImage id={a.bannerMediaId} priority sizes="(min-width:1280px) 1216px, 100vw" className="aspect-[4/3] rounded-lg sm:aspect-[16/9] lg:aspect-[21/9]" />
        </div>
        <div className="container-x grid gap-6 py-12 text-[18px] leading-[1.75] text-ink/85 lg:grid-cols-12 lg:gap-16 lg:py-16">
          <div className="lg:col-span-5 lg:col-start-1" aria-hidden="true" />
          <div className="space-y-5 lg:col-span-7 lg:col-start-6">
            {a.intro.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          </div>
        </div>
      </section>

      <section className="bg-stone section-y" aria-labelledby="devs-h">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <h2 id="devs-h" className="text-[34px] leading-tight lg:text-[48px]">{a.developmentsHeading}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted">{a.developmentsIntro}</p>
          </Reveal>
          <ul className="mt-10 grid gap-6 lg:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 90}>
                <Link to={`/projects/${p.slug}`} data-theme={p.theme} className="group block h-full overflow-hidden rounded-lg bg-white ring-1 ring-line transition-colors hover:ring-cp-green">
                  <ResponsiveImage id={p.heroMediaId} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[16/10]" imgClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
                  <div className="p-6 lg:p-8">
                    <h3 className="text-[30px] leading-tight lg:text-[36px]">{p.name}</h3>
                    <p className="mt-1 text-[15px] font-semibold text-[color:var(--p-accent)]">{p.locationShort}</p>
                    <p className="mt-4 text-[16px] leading-relaxed text-muted">{p.shortDescription}</p>
                    <p className="mt-4 text-[15px] text-ink">{p.componentHighlights}</p>
                    <span className="mt-6 inline-flex min-h-11 items-center gap-2 text-[16px] font-semibold text-cp-green">{t.home.explore} {p.name}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y" aria-labelledby="team-h">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <h2 id="team-h" className="text-[34px] leading-tight lg:text-[52px]">{a.teamHeading}</h2>
              <p className="mt-4 text-[19px] leading-relaxed text-cp-green lg:text-[21px]">{a.teamLede}</p>
            </Reveal>
            <Reveal className="space-y-5 text-[17.5px] leading-[1.75] text-ink/85 lg:col-span-7" delay={90}>
              {a.teamBody.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </Reveal>
          </div>
          <Reveal className="mt-10 lg:mt-14" delay={120}>
            <ResponsiveImage id={a.teamPhotoMediaId} sizes="(min-width:1280px) 1216px, 100vw" className="aspect-[1200/630] rounded-lg" />
          </Reveal>
        </div>
      </section>

      <section className="bg-stone section-y" aria-labelledby="steps-h">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <h2 id="steps-h" className="text-[34px] leading-tight lg:col-span-4 lg:text-[46px]">{a.stepsHeading}</h2>
          <ol className="lg:col-span-8">
            {a.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80} className="grid grid-cols-[3rem_1fr] gap-5 border-t border-line py-7 first:border-t-0 first:pt-0 lg:grid-cols-[4rem_1fr] lg:py-9">
                <span className="tnum font-display text-[34px] leading-none text-cp-green lg:text-[44px]">{i + 1}</span>
                <div>
                  <h3 className="text-[24px] leading-snug lg:text-[28px]">{s.title}</h3>
                  <p className="mt-2 max-w-xl text-[17px] leading-relaxed text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-white py-14 lg:py-20" aria-labelledby="seller-h">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="flex items-start gap-4 lg:col-span-4">
            <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-teal text-white"><ShieldCheck className="h-6 w-6" aria-hidden="true" /></span>
            <h2 id="seller-h" className="text-[28px] leading-tight lg:text-[34px]">{a.sellerHeading}</h2>
          </div>
          <div className="lg:col-span-8">
            <p className="max-w-2xl text-[17px] leading-relaxed text-ink/85">{a.sellerBody}</p>
            {/* ★G2: broker name and PRC license appear here once supplied. */}
            <p className="mt-5 max-w-2xl rounded-md bg-stone px-4 py-3 text-[15.5px] text-muted">{a.sellerPending}</p>
          </div>
        </div>
      </section>

      <InquiryBand />
    </>
  );
}
