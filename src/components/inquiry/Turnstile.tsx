// Cloudflare Turnstile (managed mode). Renders nothing until VITE_TURNSTILE_SITE_KEY is set.
import { useEffect, useRef, useState } from "react";
import { siteId } from "../../lib/site";

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void } } }
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
let loader: Promise<void> | null = null;

function load(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loader ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true; s.onload = () => resolve(); s.onerror = reject;
    document.head.appendChild(s);
  });
  return loader;
}

export function Turnstile({ onToken }: { onToken: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  // Preview hosts are not on the widget's domain list, so no widget there. Decided after mount to keep hydration stable.
  useEffect(() => { setOn(!!SITE_KEY && siteId() !== "preview"); }, []);
  useEffect(() => {
    if (!on) { onToken("unconfigured"); return; }
    let id: string | undefined;
    load().then(() => {
      if (ref.current && window.turnstile) id = window.turnstile.render(ref.current, { sitekey: SITE_KEY, appearance: "interaction-only", callback: onToken, "expired-callback": () => onToken("") });
    }).catch(() => onToken(""));
    return () => { if (id) window.turnstile?.remove(id); };
  }, [onToken, on]);
  return on ? <div ref={ref} /> : null;
}
