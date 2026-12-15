import { getContent, getFlagships } from "../content/getContent";
import { Seo } from "../lib/seo";
import { IntroDoors } from "../components/home/IntroDoors";
import { DiptychHero } from "../components/home/DiptychHero";
import { WelcomeStrip } from "../components/project/WelcomeStrip";
import { Intro } from "../components/home/Intro";
import { FlagshipFeature } from "../components/home/FlagshipFeature";
import { HomeTypeFinder } from "../components/home/HomeTypeFinder";
import { InquiryBand } from "../components/home/InquiryBand";

export default function Home() {
  const c = getContent();
  const org = { "@context": "https://schema.org", "@type": "Organization", name: c.seo.siteName };
  return (
    <>
      <Seo title={c.seo.homeTitle} description={c.seo.homeDescription} path="/" imageId={getFlagships()[0]?.heroMediaId} jsonLd={[org]} />
      <IntroDoors />
      <DiptychHero />
      <WelcomeStrip />
      <Intro />
      {getFlagships().map((p, i) => <FlagshipFeature key={p.slug} project={p} flip={i % 2 === 1} />)}
      <HomeTypeFinder />
      {/* PH-02: "Why Century Properties" stays hidden until each proof point is approved (★C1). */}
      <InquiryBand />
    </>
  );
}
