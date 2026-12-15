-- Admin accounts, sessions and login throttling (Cloudflare only, no third-party sign-in).
-- The old admin_users table (email and external sign-in) is left in place and unused.
CREATE TABLE admins (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  email TEXT,
  password_hash TEXT NOT NULL,                 -- pbkdf2$<iterations>$<salt b64>$<hash b64>
  must_change_password INTEGER NOT NULL DEFAULT 1,
  role TEXT NOT NULL CHECK (role IN ('owner','site_admin')),
  site_id TEXT,                                -- the one site a site_admin is assigned to; NULL for the owner
  permissions TEXT NOT NULL DEFAULT '[]',      -- JSON array of permission keys; the owner implicitly has all
  is_active INTEGER NOT NULL DEFAULT 1,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  last_login_at TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,                 -- SHA-256 of the cookie token; the token itself is never stored
  admin_id TEXT NOT NULL REFERENCES admins(id),
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,                    -- absolute limit (7 days)
  ip TEXT,
  user_agent TEXT
);
CREATE INDEX admin_sessions_admin ON admin_sessions(admin_id);

CREATE TABLE login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip TEXT NOT NULL,
  username TEXT,
  ok INTEGER NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX login_attempts_ip ON login_attempts(ip, at);
