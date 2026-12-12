import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} '.\-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function clean(v: unknown, max: number): string | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.replace(/<[^>]*>/g, "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return s ? s.slice(0, max) : undefined;
}

export function validName(s: string | undefined): s is string {
  return !!s && s.length >= 1 && s.length <= 60 && NAME_RE.test(s);
}

export function validEmail(s: string | undefined): boolean {
  return !!s && s.length <= 254 && EMAIL_RE.test(s);
}

export function normalizeMobile(country: unknown, number: unknown): string | null {
  if (typeof number !== "string" || number.length > 40) return null;
  const cc = typeof country === "string" && /^[A-Z]{2}$/.test(country) ? (country as CountryCode) : "PH";
  const parsed = parsePhoneNumberFromString(number, cc);
  if (!parsed || !parsed.isValid()) return null;
  const type = parsed.getType();
  // min metadata cannot always tell the type; accept unknown, mobile, and fixed-line-or-mobile.
  if (type && type !== "MOBILE" && type !== "FIXED_LINE_OR_MOBILE") return null;
  return parsed.number;
}
