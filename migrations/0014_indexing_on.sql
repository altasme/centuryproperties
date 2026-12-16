-- Search engines may list both websites (client, 2026-12-16). Each site is its own canonical address.
UPDATE websites SET seo_mode = 'index', updated_at = datetime('now') WHERE id IN ('sales_division', 'sales_team');
