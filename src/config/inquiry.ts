export const PROMPT = {
  autoOnRoutes: ["/projects/:slug"], // flagship landing pages only; never home, legal, admin
  delayMs: 5000, // VISIBLE time on page, paused while tab is hidden
  dismissCooldownDays: 3,
  reopenAfterBlockMs: 1500,
  successAutoCloseMs: 6000,
  noticeVersion: "2026-12-v1", // bump whenever the privacy line changes
  storagePrefix: "century",
} as const;
export const LEAD_ALERTS = "off"; // Phase 2 (§16.1)
export const AGENT_ROUTING = "off"; // Phase 2
export const CRM_SYNC = "off"; // Phase 2
