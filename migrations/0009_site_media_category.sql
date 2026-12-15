-- Gallery photos carry a type (aerial, exteriors and so on) so the gallery's filter buttons can group them.
ALTER TABLE site_media ADD COLUMN category TEXT;
