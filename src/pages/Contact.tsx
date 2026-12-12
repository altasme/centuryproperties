import { getContent } from "../content/getContent";
import { Seo } from "../lib/seo";
import { InlineInquiry } from "../components/inquiry/InlineInquiry";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { ContactRows } from "../components/layout/ContactRows";

export default function Contact() {
  const t = getContent();
  return (
    <>
      <Seo title={`${t.contact.heading} | ${t.seo.siteName}`} description={t.contact.intro} path="/contact" />
      <section className="container-x grid gap-12 pb-16 pt-12 lg:grid-cols-12 lg:gap-16 lg:pb-28">
        <div className="lg:col-span-5">
          <h1 className="text-[44px] leading-[1.05] lg:text-[64px]">{t.contact.heading}</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{t.contact.intro}</p>
          <ContactRows />
          <ResponsiveImage id={t.contact.mediaId} sizes="(min-width:1024px) 40vw, 100vw" className="mt-10 hidden aspect-[4/3] rounded-lg lg:block" label="top-left" />
        </div>
        <div className="lg:col-span-7">
          <InlineInquiry trigger="contact" projectSlug={null} heading={t.prompt.general.heading} body={t.prompt.general.body} submitLabel={t.prompt.general.button} />
        </div>
      </section>
    </>
  );
}
