// Titles, descriptions, Open Graph, and JSON-LD (spec §13.3). The edge middleware rewrites
// canonical, og:url, and robots per host; these are the defaults for Website A.
import { Head } from "vite-react-ssg";
import { getContent } from "../content/getContent";
import { src } from "../components/ui/ResponsiveImage";

export function Seo({ title, description, path, imageId, jsonLd }: { title: string; description: string; path: string; imageId?: string; jsonLd?: object[] }) {
  const site = getContent().seo.siteName;
  const image = imageId ? src(imageId, 1200) : undefined;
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
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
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
