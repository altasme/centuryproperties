import { useEffect, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { InquiryProvider } from "../../lib/inquiry/InquiryContext";
import { QuoteDialog } from "../inquiry/QuoteDialog";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SkipLinks } from "./SkipLinks";
import { StickyCta } from "./StickyCta";
import { ChatWidget } from "../inquiry/ChatWidget";
import { activateEdits, getContent, isPreview } from "../../content/getContent";
import { useContentVersion } from "../../lib/useContentVersion";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  // Always land at the top of a new page; the browser must not restore the previous page's scroll position.
  useEffect(() => { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; }, []);
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { requestAnimationFrame(() => el.scrollIntoView({ behavior: "instant" })); return; }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  const edits = useContentVersion();
  useEffect(() => { activateEdits(); }, []);
  return (
    <InquiryProvider>
      <ScrollManager />
      <SkipLinks />
      <Header />
      <main key={`m${edits}`} id="main" tabIndex={-1} className="pt-[var(--header-h)] outline-none">
        <Outlet />
      </main>
      <Footer key={`f${edits}`} />
      <StickyCta />
      {isPreview() && <div className="fixed bottom-4 left-4 z-[90] rounded-full bg-teal px-4 py-2 text-[13px] font-semibold text-white shadow-lg">{getContent().preview.label}</div>}
      <ChatWidget />
      <InquiryPrompt />
      <QuoteDialog />
    </InquiryProvider>
  );
}
