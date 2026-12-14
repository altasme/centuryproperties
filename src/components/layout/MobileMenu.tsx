import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X, ArrowRight } from "lucide-react";
import { getContent, getFlagships } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import { useVisitor, useCaptured } from "../../lib/inquiry/useVisitor";
import { fill } from "../../content/getContent";
import { Logo } from "./Logo";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = getContent().nav;
  const { openPrompt, pageContext, block } = useInquiry();
  const captured = useCaptured();
  const visitor = useVisitor();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const release = block();
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const f = ref.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { release(); document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [open, onClose, block]);

  if (!open) return null;
  return (
    <div id="mobile-menu" ref={ref} role="dialog" aria-modal="true" aria-label={c.menu}
      className="fixed inset-0 z-[55] flex flex-col bg-white text-ink motion-safe:animate-[fade_250ms_ease-out] lg:hidden">
      <div className="container-x flex h-[var(--header-h)] items-center justify-between">
        <Logo />
        <button onClick={onClose} className="-mr-2 inline-flex h-12 items-center gap-2 rounded-md px-3 text-[15px] font-semibold text-teal">
          <X className="h-6 w-6" aria-hidden="true" />{c.closeMenu}
        </button>
      </div>
      <nav aria-label="Main" className="container-x flex-1 overflow-y-auto pb-6 pt-4">
        <ul className="space-y-3">
          {getFlagships().map((p) => (
            <li key={p.slug}>
              <Link to={`/projects/${p.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-lg p-2 hover:bg-stone">
                <ResponsiveImage id={p.thumbMediaId} sizes="96px" className="h-20 w-24 shrink-0 rounded-md" />
                <span>
                  <span className="block font-display text-[24px] leading-tight">{p.name}</span>
                  <span className="text-[14px] text-muted">{p.locationShort}</span>
                </span>
                <ArrowRight className="ml-auto h-5 w-5 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="my-6 h-px bg-line" />
        <ul className="space-y-1 font-display text-[24px]">
          <li><Link to="/projects" onClick={onClose} className="block py-2">{c.allProjects}</Link></li>
          <li><Link to="/about" onClick={onClose} className="block py-2">{c.about}</Link></li>
          <li><Link to="/contact" onClick={onClose} className="block py-2">{c.contact}</Link></li>
        </ul>
      </nav>
      <div className="container-x pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
        {captured
          ? (visitor && <p className="py-3 text-center text-[16px] font-semibold text-teal">{fill(getContent().welcome.hello, { firstName: visitor.firstName })}</p>)
          : (
        <button
          onClick={(e) => { onClose(); openPrompt({ trigger: "cta_nav", projectSlug: pageContext.projectSlug, opener: e.currentTarget }); }}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-cp-green px-6 text-[16px] font-semibold text-white">
          {c.cta}
        </button>
          )}
      </div>
    </div>
  );
}
