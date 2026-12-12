import { Link } from "react-router-dom";
import { getContent, getFlagships } from "../content/getContent";
import { Seo } from "../lib/seo";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";

export default function NotFound() {
  const t = getContent();
  return (
    <>
      <Seo title={`${t.notFound.heading} | ${t.seo.siteName}`} description={t.notFound.body} path="/404" />
      <section className="container-x pb-24 pt-[calc(var(--header-h)+56px)]">
        <h1 className="text-[40px] leading-tight lg:text-[56px]">{t.notFound.heading}</h1>
        <p className="mt-4 text-[17px] text-muted">{t.notFound.body}</p>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {getFlagships().map((p) => (
            <li key={p.slug}>
              <Link to={`/projects/${p.slug}`} className="group block overflow-hidden rounded-[20px] ring-1 ring-black/8">
                <ResponsiveImage id={p.heroMediaId} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/10]" label="top-left" />
                <p className="p-5 font-display text-[26px]">{p.name}<span className="ml-2 text-[15px] font-sans text-muted">{p.locationShort}</span></p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
