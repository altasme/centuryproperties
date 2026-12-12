import { PROMPT } from "../../config/inquiry";
import { siteId } from "../site";

const key = (name: string) => `${PROMPT.storagePrefix}_${name}_${siteId()}`;
const safe = <T,>(fn: () => T, fallback: T): T => { try { return fn(); } catch { return fallback; } };

export const store = {
  submitted: () => safe(() => !!localStorage.getItem(key("lead_submitted")), false),
  markSubmitted: () => safe(() => localStorage.setItem(key("lead_submitted"), new Date().toISOString()), undefined),
  dismissedRecently: (now = Date.now()) => safe(() => {
    const v = localStorage.getItem(key("prompt_dismissed"));
    return !!v && now - Date.parse(v) < PROMPT.dismissCooldownDays * 86400000;
  }, false),
  markDismissed: () => safe(() => localStorage.setItem(key("prompt_dismissed"), new Date().toISOString()), undefined),
  shownThisSession: () => safe(() => sessionStorage.getItem("century_prompt_shown") === "1", false),
  markShown: () => safe(() => sessionStorage.setItem("century_prompt_shown", "1"), undefined),
  visitorId: () => safe(() => {
    let v = localStorage.getItem(key("vid"));
    if (!v) { v = crypto.randomUUID(); localStorage.setItem(key("vid"), v); }
    return v;
  }, "unknown"),
};
