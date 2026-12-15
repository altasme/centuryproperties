import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { getContent, getFlagships, getProjects, getProject } from "../../content/getContent";
import { NAV_MODE, NAV_PROJECTS_THRESHOLD } from "../../config/flags";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { useVisitor, useCaptured } from "../../lib/inquiry/useVisitor";
import { fill } from "../../content/getContent";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const { pathname } = useLocation();
  const c = getContent().nav;
  const { openPrompt, pageContext } = useInquiry();
  const captured = useCaptured();
  const visitor = useVisitor();
  const [pastHero, setPastHero] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const project = pageContext.projectSlug ? getProject(pageContext.projectSlug) : undefined;
  const showProjectsItem = NAV_MODE === "auto" && getProjects().length > NAV_PROJECTS_THRESHOLD;

  useEffect(() => {
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);
  useEffect(() => setMenuOpen(false), [pathname]);

  const link = "relative py-2 text-[15px] font-medium text-ink transition-colors hover:text-cp-green aria-[current=page]:text-cp-green aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[10px]";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white">
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link to="/" onClick={(e) => { if (pathname === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }} className="rounded-md focus-visible:outline-offset-4" aria-label={`${getContent().brand.name} ${getContent().brand.division}, ${c.home}`}>
          <Logo />
        </Link>
        {project && pastHero && (
          <span className="hidden truncate font-display text-[19px] xl:block" style={{ color: "var(--p-accent)" }} data-theme={project.theme} aria-hidden="true">{project.name}</span>
        )}
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {showProjectsItem
            ? <NavLink to="/projects" className={link}>{c.projects}</NavLink>
            : getFlagships().map((p) => <NavLink key={p.slug} to={`/projects/${p.slug}`} className={link}>{p.name}</NavLink>)}
          <NavLink to="/about" className={link}>{c.about}</NavLink>
          <NavLink to="/contact" className={link}>{c.contact}</NavLink>
          {captured
            ? (visitor && <span className="text-[15px] font-semibold text-teal">{fill(getContent().welcome.hello, { firstName: visitor.firstName })}</span>)
            : (
          <button
            onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug: pageContext.projectSlug, opener: e.currentTarget })}
            className="inline-flex min-h-11 items-center rounded-md bg-cp-green px-5 text-[15px] font-semibold text-white transition-colors hover:bg-cp-green-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2"
          >
            {c.cta}
          </button>
            )}
        </nav>
        <button ref={menuBtn} onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-controls="mobile-menu"
          className="-mr-2 inline-flex h-12 items-center gap-2 rounded-md px-3 text-[15px] font-semibold text-teal lg:hidden">
          <Menu className="h-6 w-6" aria-hidden="true" />{c.menu}
        </button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => { setMenuOpen(false); menuBtn.current?.focus(); }} />
    </header>
  );
}
