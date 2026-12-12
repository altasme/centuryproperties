import { getContent, getFlagships } from "../content/getContent";
import { Seo } from "../lib/seo";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { Reveal } from "../components/ui/Reveal";

export default function About() {
  const t = getContent();
  const a = t.about;
  const [x, y] = getFlagships();
  return (
    <>
      <Seo title={`${a.heading} | ${t.seo.siteName}`} description={a.intro[0]} path="/about" />
      <section className="container-x grid gap-12 pb-16 pt-[calc(var(--header-h)+56px)] lg:grid-cols-12 lg:pb-24">
        <div className="lg:col-span-6">
          <p className="eyebrow text-brass-ink">{t.home.eyebrow}</p>
          <h1 className="mt-3 text-[44px] leading-[1.05] lg:text-[64px]">{a.heading}</h1>
          <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-ink/80">{a.intro.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          {x && <ResponsiveImage id={x.thumbMediaId} sizes="25vw" className="aspect-[3/4] rounded-[18px]" label="top-left" />}
          {y && <ResponsiveImage id={y.thumbMediaId} sizes="25vw" className="mt-12 aspect-[3/4] rounded-[18px]" label="top-left" />}
        </div>
      </section>
      <section className="bg-stone section-y" aria-labelledby="steps-h">
        <div className="container-x">
          <h2 id="steps-h" className="text-[34px] lg:text-[44px]">{a.stepsHeading}</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {a.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80} className="rounded-[20px] bg-white p-7 ring-1 ring-black/8">
                <span className="numeral text-[44px] leading-none text-brass-ink">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 font-display text-[24px] text-ink">{s.title}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-muted">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <section className="container-x section-y" aria-labelledby="seller-h">
        <h2 id="seller-h" className="text-[28px] lg:text-[34px]">{a.sellerHeading}</h2>
        {/* ★G2: broker name and PRC license appear here once supplied. */}
        <p className="mt-4 max-w-2xl text-[16px] text-muted">{a.sellerPending}</p>
      </section>
    </>
  );
}
