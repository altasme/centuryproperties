export interface Env {
  DB: D1Database;
  /** Photos uploaded from the admin (R2). */
  MEDIA: R2Bucket;
  TURNSTILE_SECRET?: string;
  /** "1" only on preview deployments, lets the form work before Turnstile is configured. */
  ALLOW_UNVERIFIED_PREVIEW?: string;
  /** Sends the new-lead emails (Resend). Stored as a Worker secret, never in the repo. */
  RESEND_API_KEY?: string;
  /** The "from" of those emails. Needs an address on a domain verified in Resend. */
  LEAD_ALERT_FROM?: string;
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
