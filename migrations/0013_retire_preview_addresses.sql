-- The cpwebsite1 and cpwebsite2 preview addresses are retired (client, 2026-12-16). Only the main domains remain.
UPDATE websites SET hosts = '["theurbannestcollective.com","www.theurbannestcollective.com"]', updated_at = datetime('now') WHERE id = 'sales_division';
UPDATE websites SET hosts = '["rcrealtyconnect.com","www.rcrealtyconnect.com"]', updated_at = datetime('now') WHERE id = 'sales_team';
