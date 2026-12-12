// Defaults only. Real values come from the D1 websites table via functions/_middleware.ts.
export const SITE_DEFAULTS = {
  sales_division: { siteName: "Century Properties Sales Division", seoMode: "index" },
  sales_team: { siteName: "Century Properties Sales Team", seoMode: "canonical_to:sales_division" },
} as const;
export type SiteId = keyof typeof SITE_DEFAULTS | "preview";
