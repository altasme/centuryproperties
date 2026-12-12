import { getContent } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";

export function SkipLinks() {
  const { state } = useInquiry();
  const c = getContent();
  const cls = "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-ink focus:shadow-lg";
  return (
    <>
      <a href="#main" className={cls}>{c.nav.skip}</a>
      {state.open && state.auto && (
        <a href="#inquiry" className={cls} onClick={(e) => { e.preventDefault(); document.querySelector<HTMLElement>('[role="dialog"] input')?.focus(); }}>
          {c.prompt.details.button}
        </a>
      )}
    </>
  );
}
