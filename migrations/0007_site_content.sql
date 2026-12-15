-- Per-website text edits (client request 2026-12-15). One row per changed piece of text and website.
-- A missing row means the website uses the original wording.
CREATE TABLE IF NOT EXISTS site_content (
  site_id TEXT NOT NULL,
  path TEXT NOT NULL,
  value TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (site_id, path)
);
