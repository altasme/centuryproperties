import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { fill, getContent, getFlagships } from "../../content/getContent";
import { PROMPT } from "../../config/inquiry";
import { normalizeMobile, countryOptions } from "../../lib/inquiry/phone";
import { store } from "../../lib/inquiry/storage";
import { captureAttribution } from "../../lib/inquiry/attribution";
import { track } from "../../lib/analytics";
import { useInquiry, type Trigger } from "../../lib/inquiry/InquiryContext";
import { tidyName } from "../../lib/inquiry/useVisitor";
import { Turnstile } from "./Turnstile";

interface Props {
  trigger: Trigger;
  projectSlug: string | null; // null = general inquiry with interest chips
  componentSlug?: string | null;
  submitLabel: string;
  autoFocus?: boolean;
  emailRequired?: boolean; // the required pop-up asks for an email address as well
  onSuccess: (firstName: string, projectName: string | null) => void;
}

type Field = "firstName" | "mobile" | "email";
const NAME_RE = /^[\p{L}][\p{L}\p{M} .'’-]{0,59}$/u;

export function InquiryForm({ trigger, projectSlug, componentSlug, submitLabel, autoFocus, emailRequired, onSuccess }: Props) {
  const c = getContent().prompt;
  const flagships = getFlagships();
  const { pageStart } = useInquiry();
  const uid = useId();
  const firstRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState({ firstName: "", country: "PH", mobile: "", email: "", company: "" });
  const [interest, setInterest] = useState<string | null>(projectSlug);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "rate">("idle");
  const [token, setToken] = useState<string>("");
  const [countries, setCountries] = useState<{ code: string; label: string }[]>([{ code: "PH", label: "Philippines (+63)" }]);

  useEffect(() => { setCountries(countryOptions()); }, []);
  useEffect(() => { if (autoFocus) firstRef.current?.focus(); }, [autoFocus]);
  // A returning visitor does not retype their first name.
  useEffect(() => { const v = store.visitor(); if (v) setValues((x) => x.firstName ? x : { ...x, firstName: v.firstName }); }, []);

  const projectName = flagships.find((p) => p.slug === (projectSlug ?? interest))?.name ?? null;

  function validate(field: Field, v = values): string | undefined {
    if (field === "firstName") return NAME_RE.test(v.firstName.trim().replace(/\s+/g, " ")) ? undefined : c.errors.firstName;
    if (field === "mobile") return normalizeMobile(v.country, v.mobile) ? undefined : c.errors.mobile;
    if (field === "email") {
      if (!v.email.trim()) return emailRequired ? c.errors.emailRequired : undefined;
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()) ? undefined : c.errors.email;
    }
  }

  const onBlur = (f: Field) => setErrors((e) => ({ ...e, [f]: validate(f) }));
  const set = (f: keyof typeof values, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    if (errors[f as Field]) setErrors((e) => ({ ...e, [f]: undefined })); // clear, never re-validate while typing
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const next = { firstName: validate("firstName"), mobile: validate("mobile"), email: validate("email") };
    setErrors(next);
    const firstBad = (Object.keys(next) as Field[]).find((k) => next[k]);
    if (firstBad) { document.getElementById(`${uid}-${firstBad}`)?.focus(); track("inquiry_error", { reason: "validation" }); return; }
    setStatus("sending");
    const attr = captureAttribution();
    const body = {
      firstName: values.firstName.trim(),
      mobile: { country: values.country, number: values.mobile },
      email: values.email.trim() || undefined,
      projectSlug: projectSlug ?? interest ?? undefined,
      componentSlug: componentSlug ?? undefined,
      trigger,
      landingPage: attr.landingPage,
      submitPage: (location.pathname + location.hash).slice(0, 512),
      referrer: attr.referrer,
      utm: attr.utm, gclid: attr.gclid, fbclid: attr.fbclid,
      visitorId: store.visitorId(),
      timeOnPageMs: pageStart.current ? Date.now() - pageStart.current : undefined,
      noticeVersion: PROMPT.noticeVersion,
      turnstileToken: token,
      company: values.company,
    };
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (res.status === 201) {
        store.markSubmitted();
        store.setVisitor(values.firstName.trim(), body.projectSlug ?? null);
        track("generate_lead", { trigger, project: body.projectSlug ?? "general", component: body.componentSlug });
        onSuccess(tidyName(values.firstName.trim()), projectName);
        return;
      }
      if (res.status === 429) { setStatus("rate"); track("inquiry_error", { reason: "rate_limit" }); return; }
      if (res.status === 400) {
        const j = await res.json().catch(() => ({}));
        const errs = j?.errors ?? {};
        const mapped: Partial<Record<Field, string>> = {};
        if (errs.firstName) mapped.firstName = c.errors.firstName;
        if (errs.mobile) mapped.mobile = c.errors.mobile;
        if (errs.email) mapped.email = errs.email === "required" ? c.errors.emailRequired : c.errors.email;
        if (Object.keys(mapped).length) { setErrors(mapped); setStatus("idle"); track("inquiry_error", { reason: "validation" }); return; }
      }
      setStatus("error"); track("inquiry_error", { reason: "server" });
    } catch {
      setStatus("error"); track("inquiry_error", { reason: "server" });
    }
  }

  const sending = status === "sending";
  const privacy = fill(c.privacyLine, { projectName: projectName ?? "your inquiry" });
  const fieldCls = "mt-1.5 block w-full rounded-md border border-[color:var(--line)] bg-white px-3.5 py-3 text-[16px] text-ink outline-none transition focus:border-[color:var(--focus)] focus:ring-2 focus:ring-[color:var(--focus)]/30 disabled:opacity-60";

  return (
    <form onSubmit={submit} noValidate className="space-y-3.5">
      {projectSlug === null && (
        <fieldset>
          <legend className="text-sm font-semibold text-ink">{c.general.interestLabel}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...flagships.map((p) => ({ v: p.slug, l: p.name })), { v: "", l: c.general.notSure }].map((o) => {
              const checked = (interest ?? "") === o.v;
              return (
                <label key={o.v || "none"} className={`cursor-pointer rounded-md border px-4 py-2 text-sm transition ${checked ? "border-cp-green bg-cp-green text-white" : "border-[color:var(--line)] text-ink hover:border-cp-green"}`}>
                  <input type="radio" name={`${uid}-interest`} value={o.v} checked={checked} onChange={() => setInterest(o.v || null)} className="sr-only" disabled={sending} />
                  {o.l}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor={`${uid}-firstName`} className="text-sm font-semibold text-ink">{c.fields.firstName}</label>
        <input ref={firstRef} id={`${uid}-firstName`} className={fieldCls} autoComplete="given-name" maxLength={60} value={values.firstName}
          onChange={(e) => set("firstName", e.target.value)} onBlur={() => onBlur("firstName")} disabled={sending}
          aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? `${uid}-firstName-err` : undefined} />
        {errors.firstName && <p id={`${uid}-firstName-err`} className="mt-1.5 text-sm text-[#9B1C1C]">{errors.firstName}</p>}
      </div>

      <div>
        <label htmlFor={`${uid}-mobile`} className="text-sm font-semibold text-ink">{c.fields.mobile}</label>
        <div className="mt-1.5 flex flex-col gap-2 min-[380px]:flex-row">
          <label htmlFor={`${uid}-country`} className="sr-only">{c.fields.country}</label>
          <select id={`${uid}-country`} value={values.country} onChange={(e) => set("country", e.target.value)} disabled={sending}
            className="w-full shrink-0 rounded-md min-[380px]:w-[10.5rem] border border-[color:var(--line)] bg-white px-2 py-3 text-[15px] text-ink outline-none focus:border-[color:var(--focus)] focus:ring-2 focus:ring-[color:var(--focus)]/30">
            {countries.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
          </select>
          <input id={`${uid}-mobile`} type="tel" inputMode="tel" autoComplete="tel-national" value={values.mobile}
            onChange={(e) => set("mobile", e.target.value)} onBlur={() => onBlur("mobile")} disabled={sending}
            className={fieldCls.replace("mt-1.5 ", "")} aria-invalid={!!errors.mobile} aria-describedby={errors.mobile ? `${uid}-mobile-err` : undefined} />
        </div>
        {errors.mobile && <p id={`${uid}-mobile-err`} className="mt-1.5 text-sm text-[#9B1C1C]">{errors.mobile}</p>}
      </div>

      <div>
        <label htmlFor={`${uid}-email`} className="text-sm font-semibold text-ink">{c.fields.email}{!emailRequired && <span className="font-normal text-muted"> ({c.fields.optional})</span>}</label>
        <input id={`${uid}-email`} type="email" autoComplete="email" required={emailRequired} aria-required={emailRequired || undefined} value={values.email} className={fieldCls}
          onChange={(e) => set("email", e.target.value)} onBlur={() => onBlur("email")} disabled={sending}
          aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-err` : undefined} />
        {errors.email && <p id={`${uid}-email-err`} className="mt-1.5 text-sm text-[#9B1C1C]">{errors.email}</p>}
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input id={`${uid}-company`} tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
      </div>

      <Turnstile onToken={setToken} />

      {(status === "error" || status === "rate") && (
        <p role="alert" className="rounded-md bg-[#FDF2F2] px-3 py-2 text-sm text-[#9B1C1C]">{status === "rate" ? c.rateLimited : c.error}</p>
      )}

      <button type="submit" disabled={sending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-cp-green px-6 text-[16px] font-semibold text-white transition hover:bg-cp-green-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-80">
        {sending ? (<><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{c.sending}</>) : submitLabel}
      </button>

      <p className="text-[14px] leading-snug text-muted">
        {privacy} <Link to="/privacy" className="underline underline-offset-2 hover:text-ink">{c.privacyLinkText}</Link>
      </p>
    </form>
  );
}
