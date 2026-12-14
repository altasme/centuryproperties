import { Link } from "react-router-dom";
import { getContent, getFlagships, fill } from "../../content/getContent";
import { useVisitor } from "../../lib/inquiry/useVisitor";
import { store } from "../../lib/inquiry/storage";

// Shown only after a visitor has submitted their details. Uses nothing but what they gave us:
// their first name and the project they were viewing. No invented recommendations.
export function WelcomeStrip({ projectSlug }: { projectSlug?: string }) {
  const v = useVisitor();
  const c = getContent().welcome;
  if (!v) return null;
  const flagships = getFlagships();
  const here = projectSlug ? flagships.find((p) => p.slug === projectSlug) : undefined;
  const asked = flagships.find((p) => p.slug === v.projectSlug);
  const other = projectSlug ? flagships.find((p) => p.slug !== projectSlug) : flagships.find((p) => p.slug !== v.projectSlug);
  const vars = { firstName: v.firstName, projectName: (asked ?? here)?.name ?? "" };
  const body = projectSlug ? (asked ? fill(c.body, vars) : "") : c.homeBody;
  const link = projectSlug
    ? other && { to: `/projects/${other.slug}`, label: fill(c.otherLink, { projectName: other.name }) }
    : asked && { to: `/projects/${asked.slug}`, label: fill(c.planLink, { projectName: asked.name }) };
  return (
    <section className="border-b border-black/10 bg-[color:var(--p-tint,#EEF5F4)]" aria-label={fill(c.heading, vars)}>
      <div className="container-x flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-3xl">
          <p className="font-display text-[22px] leading-tight text-ink">{fill(c.heading, vars)}</p>
          {body && <p className="mt-1.5 text-[16px] leading-relaxed text-muted">{body}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {link && <Link to={link.to} className="inline-flex min-h-11 items-center text-[16px] font-semibold text-cp-green underline underline-offset-4 hover:text-cp-green-hover">{link.label}</Link>}
          <button onClick={() => store.clearVisitor()} className="min-h-11 text-[14.5px] text-muted underline underline-offset-4 hover:text-ink">{fill(c.clear, vars)}</button>
        </div>
      </div>
    </section>
  );
}
