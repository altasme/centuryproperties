import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { InquiryProvider } from "../../lib/inquiry/InquiryContext";
import { QuoteDialog } from "../inquiry/QuoteDialog";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SkipLinks } from "./SkipLinks";
import { StickyCta } from "./StickyCta";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { requestAnimationFrame(() => el.scrollIntoView()); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  return (
    <InquiryProvider>
      <ScrollManager />
      <SkipLinks />
      <Header />
      <main id="main" tabIndex={-1} className="pt-[var(--header-h)] outline-none">
        <Outlet />
      </main>
      <Footer />
      <StickyCta />
      <InquiryPrompt />
      <QuoteDialog />
    </InquiryProvider>
  );
}
