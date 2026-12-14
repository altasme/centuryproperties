import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText, LayoutPanelLeft, MapPin, Tag } from "lucide-react";
import { getContent, getFlagships, fill } from "../content/getContent";
import { Seo } from "../lib/seo";
import { useVisitor, useCaptured } from "../lib/inquiry/useVisitor";
import { ContactChannels } from "../components/inquiry/ContactChannels";
import { InlineInquiry } from "../components/inquiry/InlineInquiry";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { ContactRows } from "../components/layout/ContactRows";
import { Reveal } from "../components/ui/Reveal";

const ICONS = [Tag, LayoutPanelLeft, FileText];

export default function Contact() {
  const t = getContent();
  const c = t.contact;
  const captured = useCaptured();
  const visitor = useVisitor();
  const projects = getFlagships();
  const visits = projects.filter((p) => p.visit.place);
  return (
    <>
      <Seo title={`${c.heading} | ${t.seo.siteName}`} description={c.intro} path="/contact" />

      <section className="bg-stone">
        <div className="container-x grid gap-6 pb-10 pt-12 lg:grid-cols-12 lg:gap-16 lg:pb-14 lg:pt-20">
          <h1 className="text-[44px] leading-[1.04] lg:col-span-6 lg:text-[72px]">{c.heading}</h1>
          <p className="max-w-xl text-[19px] leading-relaxed text-muted lg:col-span-6 lg:self-end lg:pb-3">{c.intro}</p>
        </div>
      </section>

      <section className="bg-stone pb-16 lg:pb-24">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-10 lg:col-span-5 lg:order-1">
            <Reveal>
              <h2 className="text-[28px] leading-tight lg:text-[32px]">{c.helpHeading}</h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {c.help.map((h, i) => {
                  const Icon = ICONS[i % ICONS.length];
                  return (
                    <li key={h.title} className="flex gap-4 py-5">
                      <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-cp-green ring-1 ring-line"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <div>
                        <h3 className="font-sans text-[17px] font-semibold text-ink">{h.title}</h3>
                        <p className="mt-1 text-[15.5px] leading-relaxed text-muted">{h.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <ContactRows />
            </Reveal>

            {visits.length > 0 && (
              <Reveal>
                <h2 className="text-[28px] leading-tight lg:text-[32px]">{c.visitHeading}</h2>
                <ul className="mt-5 space-y-4">
                  {visits.map((p) => (
                    <li key={p.slug} data-theme={p.theme} className="overflow-hidden rounded-lg bg-white ring-1 ring-line">
                      <ResponsiveImage id={p.visit.mediaId ?? c.mediaId} sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[16/9]" />
                      <div className="p-5">
                        <p className="font-display text-[22px] leading-tight text-teal">{p.name}</p>
                        <p className="mt-2 flex items-start gap-2 text-[15.5px] text-ink"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--p-accent)]" aria-hidden="true" />{p.visit.place}</p>
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.visit.place ?? "")}`} target="_blank" rel="noopener noreferrer"
                          className="mt-4 inline-flex min-h-11 items-center gap-2 text-[15.5px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{c.openMaps}<ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>

          <div className="order-first lg:order-2 lg:col-span-7">
            <div>
              {t.quote.specialists.length > 0 && (
                <div className="mb-8 rounded-lg bg-white p-6 ring-1 ring-line lg:p-7">
                  <h2 className="text-[26px] leading-tight lg:text-[30px]">{c.directHeading}</h2>
                  <p className="mt-2 text-[16px] leading-relaxed text-muted">{c.directBody}</p>
                  <ContactChannels />
                </div>
              )}
              {captured ? (
                <div className="rounded-lg bg-white p-7 ring-1 ring-line">
                  <h2 className="font-display text-[28px] leading-tight text-ink">{t.welcome.contactHeading}</h2>
                  <p className="mt-3 text-[17px] leading-relaxed text-muted">{visitor ? fill(t.welcome.contactBody, { firstName: visitor.firstName }) : t.welcome.visitNote}</p>
                </div>
              ) : (
                <InlineInquiry id="contact-form" trigger="contact" projectSlug={null} heading={t.prompt.general.heading} body={t.prompt.general.body} submitLabel={t.prompt.general.button} />
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section-y" aria-labelledby="start-h">
        <div className="container-x">
          <h2 id="start-h" className="text-[30px] leading-tight lg:text-[40px]">{c.projectsHeading}</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link to={`/projects/${p.slug}`} data-theme={p.theme} className="group relative block overflow-hidden rounded-lg bg-teal text-white">
                  <ResponsiveImage id={p.heroMediaId} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9]" imgClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/5" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7">
                    <p className="text-[15px] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]">{p.locationShort}</p>
                    <p className="mt-1 flex items-center justify-between gap-3 font-display text-[28px] leading-none lg:text-[36px]">{p.name}<ArrowRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" /></p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
