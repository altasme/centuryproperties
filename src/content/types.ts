// Shared shapes for the public site, admin preview, and API (spec §7).

export type MediaCategory =
  | "overview" | "aerial" | "exterior_render" | "interior_render" | "actual_photo"
  | "amenity" | "floor_plan" | "location_map" | "masterplan" | "brochure";

export interface Media {
  id: string;
  project: string;
  category: MediaCategory;
  alt: string;
  caption: string | null;
  source: string;
  width: number;
  height: number;
  widths: number[];
}

export type ComponentType = "tower" | "midrise" | "townvilla" | "single_attached" | "single_detached";
export type AvailabilityStatus = "available" | "upcoming" | "phase_dependent" | null; // null = not yet confirmed, no chip

export interface Regulatory {
  ltsNumber: string | null;
  ltsType: "regular" | "temporary" | null;
  ltsValidUntil: string | null; // ISO date
  aaNumber: string | null;
}

export interface SpecRow { label: string; value: string }

export interface FloorPlan { mediaId: string; label: string }

export interface ProjectComponent {
  id: string;
  slug: string;
  name: string;
  componentType: ComponentType;
  typeLabel: string;
  groupLabel: string | null;
  anchor: string;
  description: string;
  status: string | null;
  unitTypes: string[] | null;
  floorAreaSqm: number | null;
  lotAreaMinSqm: number | null;
  lotAreaMaxSqm: number | null;
  bedrooms: number | null;
  bedroomsNote: string | null;
  baths: number | null;
  carports: number | null;
  features: string[];
  rooms: Record<string, string[]> | null;
  unitCountText: string | null;
  specRows: SpecRow[];
  floorPlans: FloorPlan[];
  regulatoryScope: "own" | "inherit_project";
  regulatory: Regulatory;
  completionText: string | null;
  coverMediaId: string | null;
  isPublished: boolean;
  displayOrder: number;
}

export interface Amenity {
  id: string;
  name: string;
  description: string | null;
  category: string;
  availabilityStatus: AvailabilityStatus;
  isHoaAmenity: boolean;
  mediaId: string | null;
}

export interface TravelTime { destination: string; estimate: string; group: string | null }

export interface Pillar {
  key: string;
  title: string;
  body: string;
  ownershipNote: string;
  chip: string;
  mediaId: string | null;
}

export interface KeyFact { value: string; label: string }

export interface DeliverableTable {
  title: string;
  columns: string[];
  groups: { heading: string; rows: string[][] }[];
}

export interface HomesTab {
  key: string;
  label: string;
  intro: string | null;
  componentIds: string[];
  notes: string[];
  video?: { src: string; posterMediaId: string | null; poster: string | null; title: string; alt: string } | null;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  officialName: string;
  theme: "azure-north" | "cerulean";
  isFlagship: boolean;
  locationShort: string;
  locationText: string;
  mapsQuery: string;
  developerLine: string;
  category: string;
  projectStatus: string | null;
  developmentSize: string | null;
  completionText: string | null;
  regulatory: Regulatory; // project level, used when components inherit
  headline: string | null;
  tagline: string;
  shortDescription: string;
  overviewHeading: string;
  overview: string[];
  keyFacts: KeyFact[];
  componentHighlights: string;
  heroMediaId: string;
  featureMediaId: string;
  thumbMediaId: string;
  homes: { heading: string; intro: string; tabs: HomesTab[]; compare: boolean };
  components: ProjectComponent[];
  pillars: Pillar[];
  positioning?: { heading: string; lead: string; attribution: string; items: { letter: string; text: string }[] };
  amenities: { heading: string; intro: string; groups: { category: string; intro: string | null }[]; items: Amenity[]; highlightMediaIds: string[] };
  location: { heading: string; body: string[]; mapMediaId: string | null; travelTimes: TravelTime[]; travelNote: string };
  architecture: { heading: string; body: string; points: string[]; mediaId: string | null } | null;
  features: { heading: string; body: string; points: string[]; mediaId: string | null; status?: string | null } | null;
  deliverables: DeliverableTable | null;
  interiors: { heading: string; body: string; mediaIds: string[] } | null;
  galleryMediaIds: string[];
  visit: { heading: string; body: string; place: string | null; mediaId: string | null };
  promptVariant: "details" | "visit";
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  displayOrder: number;
}

export interface PromptCopy {
  details: { heading: string; body: string; button: string };
  visit: { heading: string; body: string; button: string };
  gate: { heading: string; body: string; note: string; button: string; continue: string; perksHeading: string; perks: string[] };
  general: { heading: string; body: string; button: string; interestLabel: string; notSure: string };
  dismiss: string;
  close: string;
  privacyLine: string;
  privacyLinkText: string;
  success: string;
  successGeneral: string;
  error: string;
  rateLimited: string;
  sending: string;
  liveAnnouncement: string;
  fields: { firstName: string; mobile: string; email: string; optional: string; country: string };
  errors: { firstName: string; mobile: string; email: string; emailRequired: string };
}

export interface Specialist { name: string; role: string; channels: { kind: "call" | "viber" | "whatsapp" | "email" | "messenger" | "facebook"; label: string; value: string }[] }

export interface SiteContent {
  preview: { label: string };
  brand: { name: string; division: string; descriptor: string };
  nav: { projects: string; about: string; contact: string; cta: string; menu: string; closeMenu: string; skip: string; home: string; allProjects: string };
  quote: {
    button: string; heading: string; body: string; bodyGeneral: string; close: string; footnote: string;
    whatsapp: string; whatsappGeneral: string; emailSubject: string; emailSubjectGeneral: string;
    visitButton: string; visitHeading: string; visitBody: string; visitBodyGeneral: string; visitFootnote: string;
    visitWhatsapp: string; visitWhatsappGeneral: string; visitEmailSubject: string; visitEmailSubjectGeneral: string;
    specialists: Specialist[];
  };
  chat: { open: string; heading: string; body: string; close: string; message: string; messageGeneral: string };
  welcome: { heading: string; body: string; planLink: string; otherLink: string; clear: string; homeBody: string;
    hello: string; plansNote: string; visitNote: string; visitReach: string; bandHeading: string; bandBody: string; bandLink: string; };
  home: {
    eyebrow: string; heading: string; support: string; explore: string;
    intro: string; introLink: string;
    typeFinderHeading: string; typeFinderIntro: string;
    band: { heading: string; body: string; button: string };
    whyCentury: { heading: string; points: { title: string; body: string }[] } | null;
    featureCta: string; featureLink: string;
    typeNames: Record<"tower" | "midrise" | "townvilla" | "single_attached" | "single_detached", string>;
  };
  project: {
    sectionNav: Record<"overview" | "homes" | "amenities" | "location" | "gallery" | "plans" | "visit", string>;
    seeHomes: string; askAbout: string; askFloorPlans: string; floorPlanPlaceholder: string;
    floorPlanDisclaimer: string; masterplanDisclaimer: string;
    statusChips: Record<"available" | "upcoming" | "phase_dependent", string>;
    upcomingNote: string; plannedNote: string;
    regulatoryHeading: string; openMaps: string;
    galleryFilters: Record<string, string>; galleryAll: string; showMore: string;
    compareShow: string; compareHide: string; specLabels: Record<string, string>;
    alsoHeading: string; pillarsHeading: string; lightbox: { close: string; prev: string; next: string };
    roomsHeading: string; unitTypes: string;
    video: { play: string; note: string };
  };
  projectsIndex: { heading: string; intro: string };
  about: { heading: string; lede: string; intro: string[]; bannerMediaId: string; developmentsHeading: string; developmentsIntro: string; stepsHeading: string; steps: { title: string; body: string }[]; teamHeading: string; teamLede: string; teamBody: string[]; teamPhotoMediaId: string };
  contact: { heading: string; intro: string; formHeading: string; rowsPending: string; mediaId: string; directHeading: string; directBody: string; helpHeading: string; help: { title: string; body: string }[]; visitHeading: string; projectsHeading: string; openMaps: string };
  footer: { operatedBy: string; reference: string; copyright: string; privacy: string; terms: string; legalHeading: string };
  legal: { draftBanner: string; privacy: { heading: string; sections: { heading: string; body: string }[] }; terms: { heading: string; sections: { heading: string; body: string }[] } };
  notFound: { heading: string; body: string };
  prompt: PromptCopy;
  seo: { homeTitle: string; homeDescription: string; siteName: string; ogImage: string; ogAlt: string };
}
