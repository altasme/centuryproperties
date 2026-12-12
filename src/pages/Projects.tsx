import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getContent, getProjects } from "../content/getContent";
import { Seo } from "../lib/seo";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { Reveal } from "../components/ui/Reveal";

export default function Projects() {
  const t = getContent();
  const list = getProjects();
  return (
    <>
      <Seo title={`${t.projectsIndex.heading} | ${t.seo.siteName}`} description={t.projectsIndex.intro} path="/projects" />
      <section className="container-x pb-20 pt-12 lg:pb-28">
        <h1 className="text-[44px] leading-tight lg:text-[64px]">{t.projectsIndex.heading}</h1>
        <p className="mt-4 max-w-xl text-[17px] text-muted">{t.projectsIndex.intro}</p>
        {/* Search and filters appear only at 6 or more published projects (DIRECTORY_FILTERS = "auto"). */}
        <ul className="mt-12 grid gap-8 lg:grid-cols-2">
          {list.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 100}>
              <Link to={`/projects/${p.slug}`} data-theme={p.theme} className="group block overflow-hidden rounded-lg bg-stone ring-1 ring-line">
                <ResponsiveImage id={p.heroMediaId} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[16/10]" imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.02]" label="top-left" />
                <div className="p-7 lg:p-9">
                  <h2 className="text-[36px] leading-none lg:text-[44px]">{p.name}</h2>
                  <p className="mt-2 text-[15px] font-semibold text-[color:var(--p-accent)]">{p.locationShort}</p>
                  <p className="mt-4 text-[16px] leading-relaxed text-muted">{p.shortDescription}</p>
                  <p className="mt-5 text-[15px] font-medium text-ink">{p.componentHighlights}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-[15.5px] font-semibold text-[color:var(--p-accent)]">{t.home.explore} {p.name}<ArrowRight className="h-4 w-4 " aria-hidden="true" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
