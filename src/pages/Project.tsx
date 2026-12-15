import { useLayoutEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getContent, getProject } from "../content/getContent";
import { useAutoPrompt } from "../lib/inquiry/InquiryContext";
import { Seo, breadcrumbs } from "../lib/seo";
import { ProjectHero } from "../components/project/ProjectHero";
import { SectionNav, type NavItem } from "../components/project/SectionNav";
import { WelcomeStrip } from "../components/project/WelcomeStrip";
import { KeyFacts } from "../components/project/KeyFacts";
import { Overview } from "../components/project/Overview";
import { LifestylePillars } from "../components/project/LifestylePillars";
import { FeatureBlock } from "../components/project/FeatureBlock";
import { Positioning } from "../components/project/Positioning";
import { Homes } from "../components/project/Homes";
import { Amenities } from "../components/project/Amenities";
import { Location } from "../components/project/Location";
import { Gallery } from "../components/project/Gallery";
import { FloorPlans } from "../components/project/FloorPlans";
import { Deliverables } from "../components/project/Deliverables";
import { Interiors } from "../components/project/Interiors";
import { RegulatoryPanel } from "../components/project/RegulatoryPanel";
import { VisitBand } from "../components/project/VisitBand";
import { AlsoFromCentury } from "../components/project/AlsoFromCentury";
import NotFound from "./NotFound";

export default function Project() {
  const { slug = "" } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;
  return <ProjectPage key={p.slug} slug={p.slug} />;
}

function ProjectPage({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  const t = getContent();
  useAutoPrompt(p.slug);
  const { hash } = useLocation();
  // Arriving from the other project (or anywhere) starts at the top of this page.
  useLayoutEffect(() => { if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = t.project.sectionNav;
  const nav: NavItem[] = [
    { id: "overview", label: s.overview },
    ...(p.components.length ? [{ id: "homes", label: s.homes }] : []),
    { id: "amenities", label: s.amenities },
    { id: "location", label: s.location },
    { id: "gallery", label: s.gallery },
    ...(p.components.length ? [{ id: "plans", label: s.plans }] : []),
    { id: "visit", label: s.visit },
  ];
  return (
    <div data-theme={p.theme}>
      <Seo title={p.seoTitle} description={p.seoDescription} path={`/projects/${p.slug}`} image={`/og/${p.slug}.jpg`} imageAlt={`${p.name}, ${p.locationShort}`}
        jsonLd={[breadcrumbs([{ name: t.nav.home, path: "/" }, { name: t.nav.allProjects, path: "/projects" }, { name: p.name, path: `/projects/${p.slug}` }])]} />
      <ProjectHero project={p} />
      <WelcomeStrip projectSlug={p.slug} />
      <SectionNav items={nav} projectSlug={p.slug} />
      <KeyFacts facts={p.keyFacts} />
      <Overview project={p} />
      <LifestylePillars project={p} />
      <FeatureBlock block={p.architecture} />
      <Homes project={p} />
      <FeatureBlock block={p.features} flip />
      <Positioning project={p} />
      <Amenities project={p} />
      <Location project={p} />
      <Gallery project={p} />
      {p.components.length > 0 && <FloorPlans project={p} />}
      {p.components.length > 0 && <Deliverables table={p.deliverables} />}
      <Interiors project={p} />
      <RegulatoryPanel project={p} />
      <VisitBand project={p} />
      <AlsoFromCentury current={p.slug} />
    </div>
  );
}
