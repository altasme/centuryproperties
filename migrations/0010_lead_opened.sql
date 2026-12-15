-- A lead counts as "waiting" until someone opens it (or works it). Set the first time an admin opens it.
ALTER TABLE leads ADD COLUMN opened_at TEXT;
