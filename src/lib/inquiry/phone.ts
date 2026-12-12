import { parsePhoneNumberFromString, getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js/min";

export function normalizeMobile(country: string, number: string): string | null {
  const p = parsePhoneNumberFromString(number.trim(), country as CountryCode);
  if (!p || !p.isValid()) return null;
  const t = p.getType();
  if (t && t !== "MOBILE" && t !== "FIXED_LINE_OR_MOBILE") return null;
  return p.number;
}

let names: Intl.DisplayNames | null = null;
export function countryOptions(): { code: string; label: string }[] {
  try { names ||= new Intl.DisplayNames(["en"], { type: "region" }); } catch { /* old browsers */ }
  const list = getCountries().map((c) => ({ code: c, label: `${names?.of(c) ?? c} (+${getCountryCallingCode(c)})` }));
  list.sort((a, b) => a.label.localeCompare(b.label));
  const ph = list.findIndex((c) => c.code === "PH");
  if (ph > 0) list.unshift(list.splice(ph, 1)[0]);
  return list;
}
