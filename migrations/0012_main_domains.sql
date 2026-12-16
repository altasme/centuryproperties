-- The main domains (client, 2026-12-16). The earlier cpwebsite addresses keep working as extra addresses.
UPDATE websites SET hosts = '["theurbannestcollective.com","www.theurbannestcollective.com","cpwebsite1.altasme.com"]', primary_host = 'theurbannestcollective.com', updated_at = datetime('now') WHERE id = 'sales_division';
UPDATE websites SET hosts = '["rcrealtyconnect.com","www.rcrealtyconnect.com","cpwebsite2.altasme.com"]', primary_host = 'rcrealtyconnect.com', updated_at = datetime('now') WHERE id = 'sales_team';
