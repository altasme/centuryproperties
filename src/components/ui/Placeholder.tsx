// Placeholder registry (spec §2.1). Every instance carries a PH- id so one grep finds them all.
import type { ReactNode } from "react";

export function Placeholder({ id, children, className = "" }: { id: `PH-${string}`; children?: ReactNode; className?: string }) {
  return <div data-placeholder={id} className={className}>{children}</div>;
}
