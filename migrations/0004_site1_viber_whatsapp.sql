-- Website 1: Viber and WhatsApp now use +63 977 483 0205 (client, 2026-12-15).
UPDATE websites SET contact_json = REPLACE(contact_json, '+63 951 160 9618', '+63 977 483 0205'), updated_at = datetime('now') WHERE id = 'sales_division';
