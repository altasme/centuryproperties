// Prompt controller (spec §8.2). Manual triggers always work; the auto prompt opens only
// on flagship pages after 3s of VISIBLE time, once per tab session, never after a
// submission on this domain, and not within 3 days of a dismissal.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PROMPT } from "../../config/inquiry";
import { store } from "./storage";
import { team } from "./team";
import { captureAttribution } from "./attribution";
import { track } from "../analytics";

export type Trigger = "auto_5s" | "cta_hero" | "cta_nav" | "cta_component" | "cta_floorplan" | "cta_visit" | "home_band" | "contact";

export interface PromptRequest {
  trigger: Trigger;
  projectSlug?: string | null; // null = general inquiry
  componentSlug?: string | null;
  opener?: HTMLElement | null;
}

interface State extends PromptRequest { open: boolean; auto: boolean; openedAt: number }

interface Ctx {
  state: State;
  openPrompt: (r: PromptRequest) => void;
  closePrompt: (reason: "dismiss" | "success") => void;
  block: () => () => void; // lightbox, mobile menu: returns release
  pageContext: { projectSlug: string | null };
  setPageProject: (slug: string | null) => void;
  pageStart: React.MutableRefObject<number>;
}

const InquiryCtx = createContext<Ctx | null>(null);
const CLOSED: State = { open: false, auto: false, trigger: "cta_nav", openedAt: 0 };

export function InquiryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(CLOSED);
  const [pageProject, setPageProject] = useState<string | null>(null);
  const [blockers, setBlockers] = useState(0);
  const pageStart = useRef(0);

  useEffect(() => { captureAttribution(); store.visitorId(); }, []);

  const openPrompt = useCallback((r: PromptRequest) => {
    if (store.submitted()) return; // details already given on this device: never ask again
    setState({ ...r, open: true, auto: r.trigger === "auto_5s", openedAt: Date.now() });
    track("inquiry_prompt_shown", { trigger: r.trigger, project: r.projectSlug ?? "general", component: r.componentSlug ?? undefined });
  }, []);

  const closePrompt = useCallback((reason: "dismiss" | "success") => {
    setState((s) => {
      if (!s.open) return s;
      if (reason === "dismiss") {
        store.markDismissed();
        track("inquiry_prompt_dismissed", { trigger: s.trigger, project: s.projectSlug ?? "general", visible_ms: Date.now() - s.openedAt });
      }
      const opener = s.opener;
      if (opener && !s.auto) setTimeout(() => opener.focus(), 0);
      return CLOSED;
    });
  }, []);

  const block = useCallback(() => {
    setBlockers((b) => b + 1);
    let released = false;
    return () => { if (!released) { released = true; setBlockers((b) => b - 1); } };
  }, []);

  const value = useMemo<Ctx>(() => ({
    state, openPrompt, closePrompt, block,
    pageContext: { projectSlug: pageProject }, setPageProject, pageStart,
  }), [state, openPrompt, closePrompt, block, pageProject]);

  return (
    <InquiryCtx.Provider value={value}>
      <BlockerBridge blockers={blockers} />
      {children}
    </InquiryCtx.Provider>
  );
}

// Exposes the blocker count to the auto-prompt hook without re-rendering the tree.
const blockerRef = { current: 0 };
function BlockerBridge({ blockers }: { blockers: number }) { blockerRef.current = blockers; return null; }

export function useInquiry(): Ctx {
  const c = useContext(InquiryCtx);
  if (!c) throw new Error("InquiryProvider missing");
  return c;
}

function isTyping(lastInput: number): boolean {
  const el = document.activeElement;
  const field = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
  return field && Date.now() - lastInput < 2000;
}

// Auto prompt for one flagship page view. Time on a previous page never counts.
export function useAutoPrompt(projectSlug: string) {
  const { openPrompt, state, setPageProject, pageStart } = useInquiry();
  const openRef = useRef(state.open);
  openRef.current = state.open;

  useEffect(() => {
    setPageProject(projectSlug);
    pageStart.current = Date.now();
    return () => setPageProject(null);
  }, [projectSlug, setPageProject, pageStart]);

  useEffect(() => {
    if (team.skipsPrompt() || store.submitted() || (!PROMPT.required && (store.dismissedRecently() || store.shownThisSession()))) return;
    let visibleMs = 0;
    let last = performance.now();
    let blockedUntil = 0;
    let wasBlocked = false;
    let lastInput = 0;
    const onInput = () => { lastInput = Date.now(); };
    document.addEventListener("input", onInput, true);
    document.addEventListener("keydown", onInput, true);

    const tick = () => {
      const now = performance.now();
      if (document.visibilityState === "visible") visibleMs += now - last;
      last = now;
      if (visibleMs < PROMPT.delayMs) return;
      const blocked = blockerRef.current > 0 || openRef.current || isTyping(lastInput);
      if (blocked) { wasBlocked = true; return; }
      if (wasBlocked) { wasBlocked = false; blockedUntil = Date.now() + PROMPT.reopenAfterBlockMs; return; }
      if (Date.now() < blockedUntil) return;
      if (team.skipsPrompt() || store.submitted() || (!PROMPT.required && (store.dismissedRecently() || store.shownThisSession()))) { stop(); return; }
      store.markShown();
      openPrompt({ trigger: "auto_5s", projectSlug });
      stop();
    };
    const id = window.setInterval(tick, 200);
    const onVis = () => { last = performance.now(); };
    document.addEventListener("visibilitychange", onVis);
    function stop() {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("keydown", onInput, true);
    }
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectSlug]);
}
