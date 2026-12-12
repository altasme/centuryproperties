import type { ReactNode } from "react";

type Tone = "accent" | "neutral" | "upcoming" | "planned" | "available" | "onDark";
const TONES: Record<Tone, string> = {
  accent: "bg-[color:var(--p-accent,var(--cp-green))] text-white",
  neutral: "bg-white text-ink ring-1 ring-inset ring-[color:var(--line)]",
  available: "bg-cp-green text-white",
  upcoming: "bg-[#FFF4E0] text-[#7A4A06] ring-1 ring-inset ring-[#E9C98C]",
  planned: "bg-[color:var(--p-tint,var(--stone))] text-[color:var(--p-deep,var(--ink))] ring-1 ring-inset ring-[color:var(--p-accent,var(--cp-green))]/30",
  onDark: "bg-white/12 text-white ring-1 ring-inset ring-white/30",
};

export function Chip({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold leading-none ${TONES[tone]} ${className}`}>{children}</span>;
}
