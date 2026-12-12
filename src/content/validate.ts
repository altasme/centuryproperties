// Publish validator (spec §9B.5, §12). Shared by the build and, later, the admin.
import type { Project, ProjectComponent, Regulatory } from "./types";

export const BANNED = [
  "guaranteed", "roi", "return on investment", "appreciation", "rental yield", "passive income",
  "best investment", "lowest price", "cheapest", "hurry", "limited time", "last few units",
  "sold out soon", "act now", "don't miss", "instant approval", "no down payment",
];
// "sure" and "free" are checked as claims, not as everyday words ("make sure", "free-flowing").
const BANNED_PATTERNS = [/\bonly \d+ left\b/i, /\bsure (profit|income|return|win)\b/i, /\bfree\b(?!-)/i];

export function bannedHits(text: string): string[] {
  const t = text.toLowerCase();
  const hits = BANNED.filter((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(t));
  for (const p of BANNED_PATTERNS) if (p.test(text)) hits.push(p.source);
  return hits;
}

export function effectiveRegulatory(project: Project, c: ProjectComponent): Regulatory {
  return c.regulatoryScope === "inherit_project" ? project.regulatory : c.regulatory;
}

export function isExpired(r: Regulatory, today = new Date()): boolean {
  return !!r.ltsValidUntil && new Date(r.ltsValidUntil + "T23:59:59+08:00") < today;
}

export interface ComponentCheck { ok: boolean; errors: string[] }

export function checkComponent(project: Project, c: ProjectComponent): ComponentCheck {
  const errors: string[] = [];
  const r = effectiveRegulatory(project, c);
  if (!r.ltsNumber) errors.push("missing License to Sell number");
  if (!r.aaNumber) errors.push("missing Advertisement Approval number");
  if (isExpired(r)) errors.push("License to Sell expired");
  const hits = bannedHits([c.name, c.description, ...c.features].join(" "));
  if (hits.length) errors.push(`banned wording: ${hits.join(", ")}`);
  return { ok: errors.length === 0, errors };
}

export function checkProject(p: Project): string[] {
  const hits = bannedHits([p.name, p.tagline, p.headline ?? "", p.shortDescription, ...p.overview].join(" "));
  return hits.length ? [`banned wording: ${hits.join(", ")}`] : [];
}
