import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "secondary" | "light" | "ghostLight";
const BASE = "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 text-[16px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2";
const V: Record<Variant, string> = {
  primary: "bg-cp-green text-white hover:bg-cp-green-hover",
  secondary: "border-2 border-teal text-teal hover:bg-teal hover:text-white",
  light: "bg-white text-teal hover:bg-stone",
  ghostLight: "border-2 border-white text-white hover:bg-white hover:text-teal focus-visible:ring-white focus-visible:ring-offset-transparent",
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
