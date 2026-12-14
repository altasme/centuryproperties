export const PROMPT = {
  autoOnRoutes: ["/projects/:slug"], // flagship landing pages only; never home, legal, admin
  required: true, // client decision 2026-12-14: the auto prompt on project pages must be completed to continue (overrides spec §0.3 and §8)
  delayMs: 3000, // client decision 2026-12-14: 3s after page load (was 5s). Counted as visible time, so a hidden tab does not trigger it
  dismissCooldownDays: 3,
  reopenAfterBlockMs: 1500,
  successAutoCloseMs: 6000,
  noticeVersion: "2026-12-v2", // bump whenever the privacy line changes
  storagePrefix: "century",
} as const;
export const LEAD_ALERTS = "off"; // Phase 2 (§16.1)
export const AGENT_ROUTING = "off"; // Phase 2
export const CRM_SYNC = "off"; // Phase 2
