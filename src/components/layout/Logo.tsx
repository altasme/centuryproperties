// Official Century Properties logo (supplied 2026-12-12), cropped from the client's file.
// The lockup is drawn for light backgrounds; on dark grounds it sits on a white plate.
import { getContent } from "../../content/getContent";

export function Logo({ plate = false, className = "" }: { plate?: boolean; className?: string }) {
  const b = getContent().brand;
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span className={plate ? "rounded-md bg-white px-3 py-2" : ""}>
        <img src="/brand/lockup.webp" srcSet="/brand/lockup-450.webp 450w, /brand/lockup.webp 900w" sizes="165px"
          width="900" height="251" alt={b.name} className="h-[46px] w-auto" />
      </span>
      <span className={`hidden h-7 w-px sm:block ${plate ? "bg-white/40" : "bg-line"}`} aria-hidden="true" />
      <span className={`hidden text-[13px] font-medium leading-tight sm:block ${plate ? "text-white/85" : "text-muted"}`}>{b.division}</span>
    </span>
  );
}
