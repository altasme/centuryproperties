// Marks this browser as belonging to a signed-in team member, so the website's sign-up pop-up does not get in their way
// while they check the site. This is a convenience, not security: it only hides the pop-up on this browser, and anyone
// could set it themselves. It lapses 8 hours after the admin was last active, matching the admin's idle sign-out.
const TEAM_KEY = "century_team_member";
const PREVIEW_KEY = "century_preview_as_visitor";
const EIGHT_HOURS = 8 * 3600 * 1000;
const safe = <T,>(fn: () => T, fallback: T): T => { try { return fn(); } catch { return fallback; } };

export const team = {
  /** Called while an admin is signed in. Each call renews the 8 hours. */
  mark: () => safe(() => localStorage.setItem(TEAM_KEY, String(Date.now() + EIGHT_HOURS)), undefined),
  /** Called when the admin signs out. */
  clear: () => safe(() => localStorage.removeItem(TEAM_KEY), undefined),
  /** The admin chose to see the website the way a visitor does. */
  previewing: () => safe(() => localStorage.getItem(PREVIEW_KEY) === "1", false),
  setPreviewing: (on: boolean) => safe(() => { if (on) localStorage.setItem(PREVIEW_KEY, "1"); else localStorage.removeItem(PREVIEW_KEY); }, undefined),
  /** True for a signed-in team member who has not switched to the visitor view. */
  skipsPrompt: () => safe(() => !team.previewing() && Number(localStorage.getItem(TEAM_KEY) || 0) > Date.now(), false),
};
