-- Spec §7.1, plus: project-level regulatory fields (for components with regulatory_scope =
-- 'inherit_project') and the project_categories lookup the spec references.
CREATE TABLE websites (
  id TEXT PRIMARY KEY, site_name TEXT NOT NULL, hosts TEXT NOT NULL, primary_host TEXT NOT NULL,
  seo_mode TEXT NOT NULL DEFAULT 'index', ga4_stream_id TEXT, meta_pixel_id TEXT,
  contact_json TEXT, is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE project_categories (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, official_name TEXT, theme TEXT NOT NULL,
  is_flagship INTEGER NOT NULL DEFAULT 0, location_text TEXT, location_city TEXT, location_province TEXT,
  developer_line TEXT, category_id TEXT REFERENCES project_categories(id), project_status TEXT,
  development_size TEXT, completion_text TEXT,
  lts_number TEXT, lts_type TEXT, lts_valid_until TEXT, aa_number TEXT,
  prompt_variant TEXT,
  tagline TEXT, short_description TEXT, overview_md TEXT, content_json TEXT,
  hero_media_id TEXT, logo_media_id TEXT, og_media_id TEXT, seo_title TEXT, seo_description TEXT,
  is_published INTEGER NOT NULL DEFAULT 0, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE project_components (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), slug TEXT NOT NULL, name TEXT NOT NULL,
  component_type TEXT NOT NULL, group_label TEXT, description_md TEXT, status TEXT, unit_types TEXT,
  floor_area_sqm REAL, lot_area_min_sqm REAL, lot_area_max_sqm REAL,
  bedrooms INTEGER, bedrooms_note TEXT, baths INTEGER, carports INTEGER,
  features_json TEXT, rooms_json TEXT, unit_count_text TEXT,
  lts_number TEXT, lts_type TEXT, lts_valid_until TEXT, aa_number TEXT, regulatory_scope TEXT DEFAULT 'own',
  completion_text TEXT, has_detail_page INTEGER NOT NULL DEFAULT 0,
  cover_media_id TEXT, is_published INTEGER NOT NULL DEFAULT 0, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (project_id, slug)
);

CREATE TABLE amenities (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), name TEXT NOT NULL, description TEXT,
  category TEXT NOT NULL, availability_status TEXT, -- NULL = not yet confirmed (no chip)
  is_hoa_amenity INTEGER NOT NULL DEFAULT 1, media_id TEXT, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE travel_times (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), destination TEXT NOT NULL,
  estimate_text TEXT NOT NULL, group_label TEXT, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE project_pillars (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), key TEXT NOT NULL, title TEXT NOT NULL,
  body TEXT, ownership_note TEXT, display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE media (
  id TEXT PRIMARY KEY, provider TEXT NOT NULL, public_id TEXT, url TEXT, kind TEXT NOT NULL,
  width INTEGER, height INTEGER, bytes INTEGER, alt_text TEXT NOT NULL, caption TEXT,
  media_category TEXT NOT NULL, disclaimer_key TEXT, uploaded_by TEXT, uploaded_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE project_media (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL, component_id TEXT, amenity_id TEXT,
  media_id TEXT NOT NULL REFERENCES media(id), display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE content_blocks (
  key TEXT PRIMARY KEY, draft_json TEXT, published_json TEXT, updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT UNIQUE,
  first_name TEXT NOT NULL, mobile_e164 TEXT NOT NULL, mobile_raw TEXT NOT NULL, email TEXT,
  project_id TEXT, component_id TEXT,
  site_id TEXT NOT NULL, source_host TEXT NOT NULL, landing_page TEXT, submit_page TEXT, referrer_url TEXT,
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT, utm_term TEXT, gclid TEXT, fbclid TEXT,
  visitor_id TEXT, trigger TEXT NOT NULL, time_on_page_ms INTEGER, notice_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new', admin_notes TEXT, possible_duplicate_of TEXT,
  submitted_at TEXT NOT NULL, updated_at TEXT NOT NULL, archived_at TEXT
);
CREATE INDEX leads_submitted_at ON leads(submitted_at);
CREATE INDEX leads_status ON leads(status);
CREATE INDEX leads_site ON leads(site_id);
CREATE INDEX leads_project ON leads(project_id);
CREATE INDEX leads_mobile ON leads(mobile_e164);
CREATE INDEX leads_email ON leads(email);

CREATE TABLE lead_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL REFERENCES leads(id),
  from_status TEXT, to_status TEXT NOT NULL, changed_by TEXT NOT NULL, changed_at TEXT NOT NULL
);

CREATE TABLE admin_users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, workos_user_id TEXT,
  role TEXT NOT NULL CHECK (role IN ('owner','editor')), is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT,
  meta_json TEXT, at TEXT NOT NULL
);
