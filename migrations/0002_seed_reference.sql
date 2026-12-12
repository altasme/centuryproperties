-- Category lookup (spec §7.3 order) and the two site records. Hosts are placeholders until ★G4.
INSERT INTO project_categories (id, name, display_order) VALUES
  ('residential_estates', 'Residential Estates', 1),
  ('condominium', 'Condominium', 2),
  ('mid_rise', 'Mid-Rise Residences', 3),
  ('townhomes', 'Townhomes / Townvillas', 4),
  ('house_and_lot', 'House and Lot', 5);

INSERT INTO websites (id, site_name, hosts, primary_host, seo_mode, contact_json, is_active) VALUES
  ('sales_division', 'Century Properties Sales Division', '["domain-a.example","www.domain-a.example"]', 'domain-a.example', 'index', NULL, 1),
  ('sales_team', 'Century Properties Sales Team', '["domain-b.example","www.domain-b.example"]', 'domain-b.example', 'canonical_to:sales_division', NULL, 1);
