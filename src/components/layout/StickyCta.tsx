import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getContent } from "../../content/getContent";
import { useCaptured } from "../../lib/inquiry/useVisitor";
import { useInquiry } from "../../lib/inquiry/InquiryContext";

/** Mobile-only enquiry bar (manual trigger). Appears after the first screen on pages where a specialist chat makes sense. */
export function StickyCta() {
  const { pathname } = useLocation();
  const { openPrompt, pageContext, state } = useInquiry();
  const [show, setShow] = useState(false);
  const captured = useCaptured();
  const eligible = pathname === "/" || pathname.startsWith("/projects");

  useEffect(() => {
    const on = () => setShow(window.scrollY > 520);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  if (!eligible || !show || state.open || captured) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_18px_rgba(4,71,63,0.10)] lg:hidden">
      <button
        onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug: pageContext.projectSlug, opener: e.currentTarget })}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-cp-green px-6 text-[16px] font-semibold text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[color:var(--focus)] focus-visible:ring-offset-2">
        {getContent().nav.cta}
      </button>
    </div>
  );
}
