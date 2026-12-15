export interface Env {
  DB: D1Database;
  /** Photos uploaded from the admin (R2). */
  MEDIA: R2Bucket;
  TURNSTILE_SECRET?: string;
  /** "1" only on preview deployments, lets the form work before Turnstile is configured. */
  ALLOW_UNVERIFIED_PREVIEW?: string;
}

export interface SiteRecord {
  id: string;
  site_name: string;
  hosts: string[];
  primary_host: string;
  seo_mode: string;
  ga4_stream_id: string | null;
  meta_pixel_id: string | null;
  contact: Record<string, unknown> | null;
}
