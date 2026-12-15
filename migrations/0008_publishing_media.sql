-- Per-website publishing, uploaded images and version history (client request 2026-12-15).
-- Changes are saved as a draft, then published to the live table (site_content) in one step.
CREATE TABLE IF NOT EXISTS site_content_draft (
  site_id TEXT NOT NULL,
  path TEXT NOT NULL,
  value TEXT,               -- NULL means "go back to the original"
  updated_by TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (site_id, path)
);
CREATE TABLE IF NOT EXISTS site_media (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  alt TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  widths TEXT NOT NULL,     -- JSON array of the sizes that were stored
  bytes INTEGER NOT NULL,
  uploaded_by TEXT,
  uploaded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS site_media_site ON site_media (site_id, uploaded_at);
CREATE TABLE IF NOT EXISTS site_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,   -- every live edit at that moment: {"path": "value"}
  summary TEXT NOT NULL,
  published_by TEXT,
  published_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS site_versions_site ON site_versions (site_id, id);
