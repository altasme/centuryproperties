// Titles, descriptions, Open Graph, and JSON-LD (spec §13.3). The edge middleware rewrites
// canonical, og:url, and robots per host; these are the defaults for Website A.
import { Head } from "vite-react-ssg";
import { getContent } from "../content/getContent";

// image: a 1200 x 630 JPG in /og (built by scripts/make-og.mjs). Pages without their own share image use the home one.
// The edge middleware turns the path into an absolute URL on the host the crawler used.
export function Seo({ title, description, path, image, imageAlt, jsonLd }: { title: string; description: string; path: string; image?: string; imageAlt?: string; jsonLd?: object[] }) {
  const seo = getContent().seo;
  const site = seo.siteName;
  const img = image ?? seo.ogImage;
  const alt = imageAlt ?? seo.ogAlt;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={path} data-cp-canonical="" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={path} data-cp-ogurl="" />
      <meta property="og:image" content={img} data-cp-ogimg="" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={img} data-cp-ogimg="" />
      <meta name="twitter:image:alt" content={alt} />
      {(jsonLd ?? []).map((j, i) => <script key={i} type="application/ld+json">{JSON.stringify(j)}</script>)}
    </Head>
  );
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.path })),
  };
}
