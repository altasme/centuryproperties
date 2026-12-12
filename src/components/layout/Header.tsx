import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { getContent, getFlagships, getProjects, getProject } from "../../content/getContent";
import { NAV_MODE, NAV_PROJECTS_THRESHOLD } from "../../config/flags";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const { pathname } = useLocation();
  const c = getContent().nav;
  const { openPrompt, pageContext } = useInquiry();
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const overlay = pathname === "/" || pathname.startsWith("/projects/");
  const project = pageContext.projectSlug ? getProject(pageContext.projectSlug) : undefined;
  const showProjectsItem = NAV_MODE === "auto" && getProjects().length > NAV_PROJECTS_THRESHOLD;

  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 80); setPastHero(window.scrollY > window.innerHeight * 0.75); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);
  useEffect(() => setMenuOpen(false), [pathname]);

  const solid = !overlay || scrolled;
  const link = `relative py-2 text-[15px] font-medium transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100 aria-[current=page]:after:scale-x-100`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300 ${solid ? "bg-white/95 text-ink shadow-[0_1px_0_rgba(0,0,0,0.08)] backdrop-blur" : "bg-gradient-to-b from-black/45 to-transparent text-white"}`}>
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link to="/" className="rounded-md focus-visible:outline-offset-4" aria-label={`${getContent().brand.name} ${getContent().brand.division}, ${c.home}`}>
          <Logo light={!solid} />
        </Link>
        {project && pastHero && (
          <span className="hidden truncate font-display text-[18px] text-[color:var(--p-accent)] xl:block" data-theme={project.theme} aria-hidden="true">{project.name}</span>
        )}
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {showProjectsItem
            ? <NavLink to="/projects" className={link}>{c.projects}</NavLink>
            : getFlagships().map((p) => <NavLink key={p.slug} to={`/projects/${p.slug}`} className={link}>{p.name}</NavLink>)}
          <NavLink to="/about" className={link}>{c.about}</NavLink>
          <NavLink to="/contact" className={link}>{c.contact}</NavLink>
          <button
            onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug: pageContext.projectSlug, opener: e.currentTarget })}
            className={`inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 ${solid ? "bg-cp-green text-white hover:bg-cp-green-deep focus-visible:ring-[color:var(--focus)]" : "bg-white text-ink hover:bg-stone focus-visible:ring-white focus-visible:ring-offset-transparent"}`}
          >
            {c.cta}
          </button>
        </nav>
        <button ref={menuBtn} onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-controls="mobile-menu"
          className="-mr-2 inline-flex h-12 items-center gap-2 rounded-full px-3 text-[15px] font-semibold lg:hidden">
          <Menu className="h-6 w-6" aria-hidden="true" />{c.menu}
        </button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => { setMenuOpen(false); menuBtn.current?.focus(); }} />
    </header>
  );
}
