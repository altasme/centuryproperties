-- Website 1: the Call channel (third in the list) is +63 951 160 9618 (client, 2026-12-15).
UPDATE websites SET contact_json = json_set(contact_json, '$.specialists[0].channels[2].value', '+63 951 160 9618'), updated_at = datetime('now')
WHERE id = 'sales_division' AND json_extract(contact_json, '$.specialists[0].channels[2].kind') = 'call';
