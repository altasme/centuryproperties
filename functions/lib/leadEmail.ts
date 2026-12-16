// The email a website's support team gets for every new lead. Branded, table based and inline styled so it holds up in
// Gmail, Outlook and phone mail apps. Nothing here is sent or stored; it only builds the message.
import { parsePhoneNumberFromString } from "libphonenumber-js/min";

export interface LeadEmailInput {
  id: number;
  ref: string;
  firstName: string;
  mobileE164: string;
  email: string | null;
  projectName: string | null;
  homeName: string | null;
  trigger: string;
  siteName: string;
  host: string;
  submittedAt: string;
  repeatOf: string | null;
  isTest?: boolean;
}

const HOW: Record<string, string> = {
  auto_5s: "The welcome pop-up",
  cta_hero: "The button at the top of a development page",
  cta_nav: "The menu button",
  cta_component: "A home card",
  cta_floorplan: "A floor plan request",
  cta_visit: "The visit section",
  home_band: "The form on the home page",
  contact: "The Contact page form",
};

const C = { teal: "#04473f", tealDark: "#033630", leaf: "#34ad58", brand: "#177a3e", ground: "#f4f7f5", ink: "#10201c", muted: "#5b6b65", line: "#e1e8e4" };

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const manila = (iso: string): string => new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

export function prettyPhone(e164: string): string {
  const p = parsePhoneNumberFromString(e164);
  return p ? p.formatInternational() : e164;
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? C.brand : "#ffffff";
  const fg = primary ? "#ffffff" : C.teal;
  const border = primary ? C.brand : C.line;
  return `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;border-radius:999px;background:${bg};color:${fg};border:1px solid ${border};font:600 15px/1 Arial,Helvetica,sans-serif;text-decoration:none;">${esc(label)}</a>`;
}

function row(label: string, valueHtml: string): string {
  return `<tr><td style="padding:12px 0;border-top:1px solid ${C.line};width:34%;vertical-align:top;font:600 13px/1.5 Arial,Helvetica,sans-serif;color:${C.muted};">${esc(label)}</td><td style="padding:12px 0;border-top:1px solid ${C.line};vertical-align:top;font:15px/1.5 Arial,Helvetica,sans-serif;color:${C.ink};">${valueHtml}</td></tr>`;
}

export function buildLeadEmail(i: LeadEmailInput): { subject: string; html: string; text: string } {
  const origin = `https://${i.host}`;
  const phone = prettyPhone(i.mobileE164);
  const digits = i.mobileE164.replace(/\D/g, "");
  const interest = i.projectName ? (i.homeName ? `${i.projectName}, ${i.homeName}` : i.projectName) : "Not sure yet";
  const how = HOW[i.trigger] ?? "The website";
  const adminLink = `${origin}/admin/leads?open=${i.id}`;
  const subject = `${i.isTest ? "Test: " : ""}New inquiry from ${i.firstName}${i.projectName ? ` about ${i.projectName}` : ""} (${i.ref})`;
  const pre = `${i.firstName} just shared their details${i.projectName ? ` while looking at ${i.projectName}` : ""}. Call or message them soon.`;

  const testBanner = i.isTest
    ? `<tr><td style="padding:12px 32px;background:#fff7e0;border-bottom:1px solid #f1dca0;font:600 13px/1.5 Arial,Helvetica,sans-serif;color:#7a5a00;">This is a test of the new inquiry emails. No action is needed.</td></tr>`
    : "";
  const repeat = i.repeatOf
    ? `<tr><td style="padding:0 32px 8px;"><div style="padding:12px 14px;border-radius:10px;background:#fff7e0;border:1px solid #f1dca0;font:14px/1.5 Arial,Helvetica,sans-serif;color:#7a5a00;">This number has asked before (${esc(i.repeatOf)}). It may be someone you already spoke with.</div></td></tr>`
    : "";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.ground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground};"><tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${C.line};">
    <tr><td style="padding:24px 32px;border-bottom:1px solid ${C.line};"><img src="${esc(origin)}/brand/email-logo.png" width="168" alt="Century Properties" style="display:block;border:0;height:auto;max-width:168px;"></td></tr>
    ${testBanner}
    <tr><td style="padding:34px 32px 30px;background:${C.teal};">
      <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:1.6px;text-transform:uppercase;color:#9fe0b4;">New inquiry</div>
      <div style="margin-top:12px;font:400 32px/1.15 Georgia,'Times New Roman',serif;color:#ffffff;">${esc(i.firstName)}</div>
      <div style="margin-top:8px;font:16px/1.5 Arial,Helvetica,sans-serif;color:#dcebe4;">${i.projectName ? `is interested in ${esc(interest)}` : "wants help choosing a home"}</div>
      <div style="margin-top:18px;"><span style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.14);font:600 12.5px/1 Arial,Helvetica,sans-serif;color:#ffffff;">Came in on ${esc(i.host)}</span></div>
    </td></tr>
    <tr><td style="padding:28px 32px 6px;">
      <div style="font:600 15px/1.5 Arial,Helvetica,sans-serif;color:${C.ink};">Reach out while their interest is fresh:</div>
      <div style="margin-top:14px;">${button(`tel:${i.mobileE164}`, `Call ${phone}`, true)}${button(`https://wa.me/${digits}`, "WhatsApp", false)}${i.email ? button(`mailto:${i.email}`, "Email", false) : ""}</div>
    </td></tr>
    ${repeat}
    <tr><td style="padding:10px 32px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row("Name", esc(i.firstName))}
        ${row("Mobile", `<a href="tel:${esc(i.mobileE164)}" style="color:${C.brand};text-decoration:none;font-weight:600;">${esc(phone)}</a>`)}
        ${row("Email", i.email ? `<a href="mailto:${esc(i.email)}" style="color:${C.brand};text-decoration:none;">${esc(i.email)}</a>` : `<span style="color:${C.muted};">Not given</span>`)}
        ${row("Interested in", esc(interest))}
        ${row("They used", esc(how))}
        ${row("Received", esc(manila(i.submittedAt)) + " (Manila time)")}
        ${row("Reference", esc(i.ref))}
      </table>
    </td></tr>
    <tr><td style="padding:18px 32px 32px;">${button(adminLink, "Open this inquiry", true)}<div style="margin-top:4px;font:13px/1.5 Arial,Helvetica,sans-serif;color:${C.muted};">Opening it marks it as seen, so your team can tell what still needs attention.</div></td></tr>
    <tr><td style="padding:20px 32px;background:${C.ground};border-top:1px solid ${C.line};font:12.5px/1.6 Arial,Helvetica,sans-serif;color:${C.muted};">
      You are getting this because this address is listed as a contact for ${esc(i.host)}. The details above are personal data. Please use them only to answer this inquiry.<br>
      Century Properties Sales Division
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = [
    i.isTest ? "TEST: this is a test of the new inquiry emails. No action is needed." : null,
    i.isTest ? "" : null,
    `New inquiry on ${i.host}`,
    "",
    `${i.firstName} ${i.projectName ? `is interested in ${interest}` : "wants help choosing a home"}.`,
    "",
    `Name: ${i.firstName}`,
    `Mobile: ${phone}`,
    `Email: ${i.email ?? "Not given"}`,
    `Interested in: ${interest}`,
    `They used: ${how}`,
    `Received: ${manila(i.submittedAt)} (Manila time)`,
    `Reference: ${i.ref}`,
    i.repeatOf ? "" : null,
    i.repeatOf ? `This number has asked before (${i.repeatOf}).` : null,
    "",
    `Open this inquiry: ${adminLink}`,
    "",
    `You are getting this because this address is listed as a contact for ${i.host}.`,
    "Century Properties Sales Division",
  ].filter((l): l is string => l !== null).join("\n");

  return { subject, html, text };
}
