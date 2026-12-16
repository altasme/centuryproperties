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

const C = {
  teal: "#04473f", tealDeep: "#033630", leaf: "#34ad58", mint: "#9fe0b4", brand: "#177a3e",
  ground: "#eef3f0", panel: "#f4f7f5", ink: "#10201c", muted: "#5b6b65", line: "#e1e8e4",
};
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const manila = (iso: string): string => new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

/** "MARIA" and "maria" read as "Maria"; a name typed with mixed case is left as typed. */
function tidy(name: string): string {
  const n = name.trim();
  if (n && (n === n.toUpperCase() || n === n.toLowerCase())) return n.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase());
  return n;
}

export function prettyPhone(e164: string): string {
  const p = parsePhoneNumberFromString(e164);
  return p ? p.formatInternational() : e164;
}

/** The photo above the name: the development they asked about, or both when they have not chosen yet. */
function bannerFor(projectName: string | null): { file: string; alt: string } {
  const n = (projectName ?? "").toLowerCase();
  if (n.includes("azure")) return { file: "email-azure-north.jpg", alt: "Azure North" };
  if (n.includes("cerulean")) return { file: "email-cerulean.jpg", alt: "Cerulean Residences" };
  return { file: "email-both.jpg", alt: "Azure North and Cerulean Residences" };
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? C.brand : "#ffffff";
  const fg = primary ? "#ffffff" : C.teal;
  const border = primary ? C.brand : "#c9d6d0";
  return `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:14px 22px;border-radius:999px;background:${bg};color:${fg};border:1px solid ${border};font:700 15px/1 ${SANS};text-decoration:none;">${esc(label)}</a>`;
}

/** One labelled fact. Two of these sit side by side and stack on a phone. */
function fact(label: string, valueHtml: string): string {
  return `<td class="stack" width="50%" valign="top" style="padding:0 0 18px 0;width:50%;">
    <div style="font:700 11px/1 ${SANS};letter-spacing:1.3px;text-transform:uppercase;color:${C.muted};">${esc(label)}</div>
    <div style="margin-top:7px;font:500 15.5px/1.45 ${SANS};color:${C.ink};padding-right:14px;">${valueHtml}</div>
  </td>`;
}

export function buildLeadEmail(i: LeadEmailInput): { subject: string; html: string; text: string } {
  const origin = `https://${i.host}`;
  const first = tidy(i.firstName);
  const phone = prettyPhone(i.mobileE164);
  const digits = i.mobileE164.replace(/\D/g, "");
  const interest = i.projectName ? (i.homeName ? `${i.projectName}, ${i.homeName}` : i.projectName) : "Not sure yet";
  const how = HOW[i.trigger] ?? "The website";
  const adminLink = `${origin}/admin/leads?open=${i.id}`;
  const banner = bannerFor(i.projectName);
  const subject = `${i.isTest ? "Test: " : ""}New inquiry from ${first}${i.projectName ? ` about ${i.projectName}` : ""} (${i.ref})`;
  const pre = `${first} just shared their details${i.projectName ? ` while looking at ${i.projectName}` : ""}. Call or message them soon.`;
  const lead = i.projectName ? `is interested in ${esc(interest)}` : "wants help choosing a home";

  const testBanner = i.isTest
    ? `<tr><td style="padding:12px 32px;background:#fff7e0;border-bottom:1px solid #f1dca0;font:600 13px/1.5 ${SANS};color:#7a5a00;">This is a test of the new inquiry emails. No action is needed.</td></tr>`
    : "";
  const repeat = i.repeatOf
    ? `<tr><td class="pad" style="padding:0 32px 22px;"><div style="padding:13px 16px;border-radius:12px;background:#fff7e0;border:1px solid #f1dca0;font:14px/1.55 ${SANS};color:#7a5a00;"><strong>They have asked before.</strong> This number came in earlier as ${esc(i.repeatOf)}, so check the earlier inquiry before you reply.</div></td></tr>`
    : "";
  const replyTip = i.email
    ? `<div style="margin-top:14px;font:13.5px/1.55 ${SANS};color:${C.muted};">Reply to this email to write to ${esc(first)} directly.</div>`
    : "";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title>
<style>
@media only screen and (max-width:520px){
  .pad{padding-left:22px !important;padding-right:22px !important}
  .stack{display:block !important;width:100% !important}
  .name{font-size:32px !important}
  .phone{font-size:24px !important}
}
</style></head>
<body style="margin:0;padding:0;background:${C.ground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground};"><tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #dbe5e0;">
    <tr><td class="pad" style="padding:20px 32px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td valign="middle"><img src="${esc(origin)}/brand/email-logo.png" width="150" alt="Century Properties" style="display:block;border:0;height:auto;max-width:150px;"></td>
        <td valign="middle" align="right" style="font:700 11px/1.4 ${SANS};letter-spacing:1.3px;text-transform:uppercase;color:${C.muted};">${esc(i.ref)}</td>
      </tr></table>
    </td></tr>
    ${testBanner}
    <tr><td style="padding:0;line-height:0;font-size:0;"><img src="${esc(origin)}/brand/${banner.file}" width="600" alt="${esc(banner.alt)}" style="display:block;border:0;width:100%;max-width:600px;height:auto;"></td></tr>
    <tr><td class="pad" style="padding:30px 32px 32px;background:${C.teal};">
      <div style="font:700 12px/1 ${SANS};letter-spacing:1.8px;text-transform:uppercase;color:${C.mint};">New inquiry</div>
      <div class="name" style="margin-top:14px;font:400 38px/1.1 ${SERIF};color:#ffffff;">${esc(first)}</div>
      <div style="margin-top:10px;font:17px/1.5 ${SANS};color:#dcebe4;">${lead}</div>
      <div style="margin-top:20px;border-top:2px solid ${C.leaf};width:44px;line-height:0;font-size:0;">&nbsp;</div>
      <div style="margin-top:14px;font:600 13px/1.4 ${SANS};color:${C.mint};">Came in on ${esc(i.host)}</div>
    </td></tr>
    <tr><td class="pad" style="padding:30px 32px 10px;">
      <div style="padding:22px 22px 14px;border-radius:16px;background:${C.panel};border:1px solid ${C.line};">
        <div style="font:700 11px/1 ${SANS};letter-spacing:1.3px;text-transform:uppercase;color:${C.muted};">Mobile</div>
        <div style="margin-top:9px;"><a class="phone" href="tel:${esc(i.mobileE164)}" style="font:700 28px/1.2 ${SANS};color:${C.ink};text-decoration:none;">${esc(phone)}</a></div>
        <div style="margin-top:16px;">${button(`tel:${i.mobileE164}`, "Call now", true)}${button(`https://wa.me/${digits}`, "WhatsApp", false)}${i.email ? button(`mailto:${i.email}`, "Email", false) : ""}</div>
      </div>
    </td></tr>
    ${repeat ? `<tr><td style="height:12px;line-height:12px;font-size:0;">&nbsp;</td></tr>${repeat}` : ""}
    <tr><td class="pad" style="padding:22px 32px 4px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>${fact("Interested in", esc(interest))}${fact("They used", esc(how))}</tr>
        <tr>${fact("Email", i.email ? `<a href="mailto:${esc(i.email)}" style="color:${C.brand};text-decoration:none;word-break:break-all;">${esc(i.email)}</a>` : `<span style="color:${C.muted};">Not given</span>`)}${fact("Received", `${esc(manila(i.submittedAt))}<br><span style="color:${C.muted};font-size:13px;">Manila time</span>`)}</tr>
      </table>
    </td></tr>
    <tr><td class="pad" style="padding:6px 32px 34px;">
      <div style="border-top:1px solid ${C.line};padding-top:24px;">
        ${button(adminLink, "Open this inquiry", true)}
        <div style="margin-top:2px;font:13.5px/1.55 ${SANS};color:${C.muted};">Opening it marks it as seen, so your team can tell what still needs a reply.</div>
        ${replyTip}
      </div>
    </td></tr>
    <tr><td class="pad" style="padding:22px 32px;background:${C.tealDeep};font:12.5px/1.65 ${SANS};color:#a9c4ba;">
      <strong style="color:#ffffff;">Century Properties Sales Division</strong><br>
      You are getting this because this address is listed as a contact for ${esc(i.host)}. The details above are personal data. Please use them only to answer this inquiry.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = [
    i.isTest ? "TEST: this is a test of the new inquiry emails. No action is needed." : null,
    i.isTest ? "" : null,
    `NEW INQUIRY on ${i.host}`,
    "",
    `${first} ${i.projectName ? `is interested in ${interest}` : "wants help choosing a home"}.`,
    "",
    `Call: ${phone}`,
    `WhatsApp: https://wa.me/${digits}`,
    "",
    `Name: ${first}`,
    `Email: ${i.email ?? "Not given"}`,
    `Interested in: ${interest}`,
    `They used: ${how}`,
    `Received: ${manila(i.submittedAt)} (Manila time)`,
    `Reference: ${i.ref}`,
    i.repeatOf ? "" : null,
    i.repeatOf ? `They have asked before: this number came in earlier as ${i.repeatOf}.` : null,
    "",
    `Open this inquiry: ${adminLink}`,
    i.email ? `Reply to this email to write to ${first} directly.` : null,
    "",
    `You are getting this because this address is listed as a contact for ${i.host}.`,
    "Century Properties Sales Division",
  ].filter((l): l is string => l !== null).join("\n");

  return { subject, html, text };
}
