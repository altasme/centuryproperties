// Prompt presentation (spec §8.4). Auto-opened: non-modal card (desktop) or bottom sheet
// (below 1024px), no focus steal, announced politely. Manual: modal, focus trapped.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { fill, getContent, getProject } from "../../content/getContent";
import { PROMPT } from "../../config/inquiry";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
// The form (and its phone metadata) loads on first open, keeping it out of the main bundle.
const InquiryForm = lazy(() => import("./InquiryForm").then((m) => ({ default: m.InquiryForm })));

export function InquiryPrompt() {
  const { state, closePrompt } = useInquiry();
  const c = getContent().prompt;
  const panelRef = useRef<HTMLDivElement>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  // Required mode: the auto prompt on a project page must be completed to continue. Manual prompts stay dismissible.
  const required = PROMPT.required && state.open && state.auto;
  const modal = required || !state.auto;

  useEffect(() => { if (state.open) setSuccess(null); }, [state.open, state.openedAt]);
  useEffect(() => {
    if (state.open && state.auto) { setAnnounce(c.liveAnnouncement); const t = setTimeout(() => setAnnounce(""), 4000); return () => clearTimeout(t); }
  }, [state.open, state.auto, c.liveAnnouncement]);

  // Esc closes; manual prompts trap focus.
  useEffect(() => {
    if (!state.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); if (!required || success) closePrompt(success ? "success" : "dismiss"); return; }
      if (e.key !== "Tab" || !modal || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select:not([disabled])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state.open, modal, required, success, closePrompt]);

  // Required mode keeps the page still behind the prompt.
  useEffect(() => {
    if (!required) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [required]);

  // Auto-opened prompts close themselves after success (sooner in required mode, where the visitor is waiting to continue).
  useEffect(() => {
    if (success && state.auto) { const t = setTimeout(() => closePrompt("success"), required ? 2500 : PROMPT.successAutoCloseMs); return () => clearTimeout(t); }
  }, [success, state.auto, required, closePrompt]);

  const project = state.projectSlug ? getProject(state.projectSlug) : undefined;
  const general = !project;
  const variant = required && project ? c.gate : project ? (project.promptVariant === "visit" && state.trigger !== "cta_floorplan" ? c.visit : c.details) : c.general;
  const vars = { projectName: project?.name ?? "" };
  const titleId = "inquiry-prompt-title";

  return (
    <>
      <div aria-live="polite" className="sr-only">{announce}</div>
      {state.open && (
        <div className={`fixed inset-0 z-[60] ${state.auto && !required ? "pointer-events-none" : ""} ${required ? "flex items-center justify-center p-4" : ""}`} data-theme={project?.theme}>
          {required && <div aria-hidden="true" className="absolute inset-0 bg-teal/70 motion-safe:animate-[fade_300ms_ease-out]" />}
          {!state.auto && <button aria-hidden="true" tabIndex={-1} className="absolute inset-0 bg-black/20 lg:bg-black/25 motion-safe:animate-[fade_300ms_ease-out]" onClick={() => closePrompt("dismiss")} />}
          <div
            ref={panelRef}
            role="dialog"
            aria-modal={modal ? "true" : "false"}
            aria-labelledby={titleId}
            className={required ? "pointer-events-auto relative max-h-[calc(100svh-2rem)] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-lg bg-white shadow-[0_24px_70px_rgba(0,0,0,0.35)] motion-safe:animate-[rise_400ms_cubic-bezier(.2,.8,.2,1)]" : `pointer-events-auto absolute inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto overscroll-contain rounded-t-3xl border-t-[3px] border-[color:var(--p-accent,var(--cp-green))] bg-white pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] motion-safe:animate-[rise_400ms_cubic-bezier(.2,.8,.2,1)] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:max-h-[calc(100vh-3rem)] lg:w-[400px] lg:rounded-2xl lg:shadow-[0_18px_60px_rgba(0,0,0,0.22)]`}
          >
            {!required && <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-black/15 lg:hidden" aria-hidden="true" />}
            {!required && <button onClick={() => closePrompt(success ? "success" : "dismiss")} aria-label={c.close}
              className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/70 transition hover:bg-black/5 hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)]">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>}
            <div className="px-6 pb-2 pt-5 lg:pt-6">
              {success ? (
                <div className="py-6 pr-6">
                  <h2 id={titleId} className="font-display text-[26px] leading-tight text-ink">{success}</h2>
                  {required && <button onClick={() => closePrompt("success")} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-md bg-[color:var(--cp-green)] px-6 text-[16px] font-semibold text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--p-accent,var(--cp-green))] focus-visible:ring-offset-2">{c.gate.continue}</button>}
                </div>
              ) : (
                <>
                  {project && !required && <p className="text-[14.5px] font-semibold text-[color:var(--p-accent,var(--cp-green))]">{project.name}</p>}
                  <h2 id={titleId} className="mt-1.5 pr-8 font-display text-[26px] leading-[1.15] text-ink">{fill(variant.heading, vars)}</h2>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{fill(variant.body, vars)}</p>
                  <div className="mt-5 min-h-[330px]">
                    <Suspense fallback={null}>
                    <InquiryForm
                      key={state.openedAt}
                      trigger={state.trigger}
                      projectSlug={general ? null : project!.slug}
                      componentSlug={state.componentSlug}
                      submitLabel={fill(variant.button, vars)}
                      autoFocus={modal}
                      onSuccess={(firstName, name) =>
                        setSuccess(name ? fill(c.success, { firstName, projectName: name }) : fill(c.successGeneral, { firstName }))}
                    />
                    </Suspense>
                  </div>
                  {required
                    ? <p className="mt-3 text-center text-[14px] text-muted">{c.gate.note}</p>
                    : <button onClick={() => closePrompt("dismiss")} className="mx-auto mt-3 block min-h-11 px-3 text-[15px] font-medium text-ink/75 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] rounded">
                    {c.dismiss}
                  </button>}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
