-- One row per email alert sent for a new lead (client request 2026-12-16). No personal details are stored here,
-- only who the alert went to (support addresses) and whether it worked.
CREATE TABLE IF NOT EXISTS lead_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL,
  recipients TEXT NOT NULL,        -- the support addresses it was sent to, comma separated
  ok INTEGER NOT NULL,             -- 1 sent, 0 not sent
  detail TEXT,                     -- a short code when it was not sent
  provider_id TEXT,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS lead_alerts_lead ON lead_alerts (lead_id);
