// Sends the new-lead email to the support addresses of the website the lead came in on, and keeps a small record of
// whether it worked. Never throws: a problem with email must not affect the visitor or the saved lead.
import type { Env, SiteRecord } from "./env";
import { buildLeadEmail, type LeadEmailInput } from "./leadEmail";

const DEFAULT_FROM = "Century Properties Sales Division <onboarding@resend.dev>";

/** Each website sends from its own address (new-lead@ its main domain), which is set up in Resend for both main domains.
 *  LEAD_ALERT_FROM overrides this; the old preview addresses fall back to Resend's shared sender. */
export function senderFor(env: Env, site: Pick<SiteRecord, "primary_host"> | null): string {
  if (env.LEAD_ALERT_FROM) return env.LEAD_ALERT_FROM;
  const host = site?.primary_host ?? "";
  if (host && !host.endsWith(".altasme.com") && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return `Century Properties Sales Division <new-lead@${host}>`;
  return DEFAULT_FROM;
}

/** Every email address listed for the website, once each. These are the people who get the alert. */
export function supportEmails(site: Pick<SiteRecord, "contact"> | null): string[] {
  const specialists = (site?.contact as { specialists?: { channels?: { kind?: string; value?: string }[] }[] } | null)?.specialists;
  const out: string[] = [];
  for (const s of Array.isArray(specialists) ? specialists : []) {
    for (const ch of Array.isArray(s?.channels) ? s.channels : []) {
      const v = typeof ch?.value === "string" ? ch.value.trim().toLowerCase() : "";
      if (ch?.kind === "email" && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v) && !out.includes(v)) out.push(v);
    }
  }
  return out.slice(0, 10);
}

/** A short code for what went wrong, never anything about the visitor. */
function reason(status: number, body: { name?: string; message?: string } | null): string {
  const msg = `${body?.name ?? ""} ${body?.message ?? ""}`.toLowerCase();
  if (status === 429) return "rate_limited";
  if (msg.includes("verify") || msg.includes("not verified")) return "domain_not_verified";
  if (msg.includes("your own email") || msg.includes("testing emails")) return "test_mode_only";
  if (status === 401 || msg.includes("api key")) return "key_rejected";
  if (status === 422 || status === 400) return "invalid_request";
  return `error_${status}`;
}

async function record(env: Env, leadId: number, recipients: string[], ok: boolean, detail: string | null, providerId: string | null): Promise<void> {
  try {
    await env.DB.prepare("INSERT INTO lead_alerts (lead_id, recipients, ok, detail, provider_id, at) VALUES (?1,?2,?3,?4,?5,?6)")
      .bind(leadId, recipients.join(", "), ok ? 1 : 0, detail, providerId, new Date().toISOString()).run();
  } catch { /* the record is a convenience, never a reason to fail */ }
}

export async function sendLeadAlert(env: Env, site: SiteRecord | null, lead: LeadEmailInput): Promise<void> {
  const to = supportEmails(site);
  if (!to.length) { await record(env, lead.id, [], false, "no_recipients", null); return; }
  if (!env.RESEND_API_KEY) { await record(env, lead.id, to, false, "no_api_key", null); return; }
  const mail = buildLeadEmail(lead);
  const payload = JSON.stringify({
    from: senderFor(env, site), to, subject: mail.subject, html: mail.html, text: mail.text,
    ...(lead.email ? { reply_to: lead.email } : {}),
    headers: { "X-Entity-Ref-ID": lead.ref },
  });
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "idempotency-key": `lead-${lead.ref}` },
        body: payload,
      });
      const data = (await res.json().catch(() => null)) as { id?: string; name?: string; message?: string } | null;
      if (res.ok) { await record(env, lead.id, to, true, null, data?.id ?? null); return; }
      if (attempt === 2 || (res.status < 500 && res.status !== 429)) { await record(env, lead.id, to, false, reason(res.status, data), null); return; }
    } catch {
      if (attempt === 2) { await record(env, lead.id, to, false, "network_error", null); return; }
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
}
