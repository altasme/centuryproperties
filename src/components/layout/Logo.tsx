// Provisional wordmark until the official Century Properties logo is supplied (★G6).
import { getContent } from "../../content/getContent";

export function Logo({ light = false }: { light?: boolean }) {
  const b = getContent().brand;
  return (
    <span className={`flex items-center gap-2.5 ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={light ? "rgba(255,255,255,0.14)" : "#0E5A3A"} />
        <path d="M9 21.5 15 10.5h3l-6 11Zm6 0 6-11h3l-6 11Z" fill="#fff" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[19px] tracking-tight">{b.name}</span>
        <span className={`eyebrow mt-1 block !text-[10.5px] !tracking-[0.22em] ${light ? "text-white/80" : "text-brass-ink"}`}>{b.division}</span>
      </span>
    </span>
  );
}
