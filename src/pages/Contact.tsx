import { useState } from "react";
import { getContent } from "../content/getContent";
import { Seo } from "../lib/seo";
import { InquiryForm } from "../components/inquiry/InquiryForm";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { ContactRows } from "../components/layout/ContactRows";

export default function Contact() {
  const t = getContent();
  const [done, setDone] = useState<string | null>(null);
  return (
    <>
      <Seo title={`${t.contact.heading} | ${t.seo.siteName}`} description={t.contact.intro} path="/contact" />
      <section className="container-x grid gap-12 pb-20 pt-[calc(var(--header-h)+56px)] lg:grid-cols-12 lg:gap-16 lg:pb-28">
        <div className="lg:col-span-5">
          <h1 className="text-[44px] leading-[1.05] lg:text-[64px]">{t.contact.heading}</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{t.contact.intro}</p>
          <ContactRows />
          <ResponsiveImage id={t.contact.mediaId} sizes="(min-width:1024px) 40vw, 100vw" className="mt-10 hidden aspect-[4/3] rounded-[20px] lg:block" label="top-left" />
        </div>
        <div className="lg:col-span-7">
          <div className="rounded-[24px] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.3)] ring-1 ring-black/8 sm:p-10">
            {done ? (
              <p role="status" className="font-display text-[28px] leading-snug text-ink">{done}</p>
            ) : (
              <>
                <h2 className="text-[30px] leading-tight">{t.prompt.general.heading}</h2>
                <p className="mt-3 text-[16px] leading-relaxed text-muted">{t.prompt.general.body}</p>
                <div className="mt-8">
                  <InquiryForm trigger="contact" projectSlug={null} submitLabel={t.prompt.general.button}
                    onSuccess={(firstName) => setDone(t.prompt.successGeneral.replace("{firstName}", firstName))} />
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
