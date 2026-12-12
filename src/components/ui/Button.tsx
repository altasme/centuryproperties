import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "secondary" | "light" | "ghostLight";
const BASE = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15.5px] font-semibold transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2";
const V: Record<Variant, string> = {
  primary: "bg-cp-green text-white hover:bg-cp-green-deep",
  secondary: "border border-current text-current hover:bg-black/5",
  light: "bg-white text-ink hover:bg-stone",
  ghostLight: "border border-white/70 text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-transparent",
};

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>(
  ({ variant = "primary", className = "", ...rest }, ref) => <button ref={ref} className={`${BASE} ${V[variant]} ${className}`} {...rest} />,
);
Button.displayName = "Button";

export function ButtonLink({ to, variant = "primary", className = "", children }: { to: string; variant?: Variant; className?: string; children: ReactNode }) {
  const external = to.startsWith("http");
  return external
    ? <a href={to} className={`${BASE} ${V[variant]} ${className}`} target="_blank" rel="noopener noreferrer">{children}</a>
    : <Link to={to} className={`${BASE} ${V[variant]} ${className}`}>{children}</Link>;
}
