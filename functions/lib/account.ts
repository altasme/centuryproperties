// What the main admin sees on the Account screen: the plan, the renewal and the add-on services.
// These are the agreed commercial details, so they are kept here in one place and changed in code when the plan changes.
export interface Service {
  key: string;
  name: string;
  status: "active" | "inactive";
  /** What is included now, in plain words. */
  detail: string;
  /** Short price line for an add-on that is not active. */
  price: string | null;
}

export const ACCOUNT = {
  renewal: { date: "2027-12-16", amountPhp: 3300 },
  /** Where the Upgrade buttons send people: WhatsApp and Viber share this number. */
  upgradeContact: { whatsappViber: "+639212836683" },
  services: [
    { key: "email_alerts", name: "Automated email notifications", status: "active", detail: "Limited to 100 notifications daily", price: null },
    { key: "sms", name: "SMS integration", status: "inactive", detail: "Send text messages from your website.", price: "\u20b12,000 one-time fee per sender name, starting from \u20b10.50 per SMS" },
    { key: "webmail", name: "Business webmail", status: "inactive", detail: "Email addresses that use your own domain name.", price: "\u20b11,500 per year per domain, plus \u20b1300 per email account" },
  ] as Service[],
};

/** Midnight today in Manila, as an ISO time, so "sent today" counts the Manila day. */
export function manilaDayStart(now = Date.now()): string {
  const m = new Date(now + 8 * 3600e3);
  return new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate()) - 8 * 3600e3).toISOString();
}
