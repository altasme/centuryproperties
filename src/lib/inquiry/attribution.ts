// First-touch attribution for the session (spec §8.1).
export interface Attribution {
  landingPage: string; referrer?: string;
  utm: { source?: string; medium?: string; campaign?: string; content?: string; term?: string };
  gclid?: string; fbclid?: string;
}

export function captureAttribution(): Attribution {
  try {
    const saved = sessionStorage.getItem("century_attr");
    if (saved) return JSON.parse(saved);
    const q = new URLSearchParams(location.search);
    const get = (k: string) => q.get(k)?.slice(0, 150) || undefined;
    const a: Attribution = {
      landingPage: (location.pathname + location.search + location.hash).slice(0, 512),
      referrer: document.referrer ? document.referrer.slice(0, 512) : undefined,
      utm: { source: get("utm_source"), medium: get("utm_medium"), campaign: get("utm_campaign"), content: get("utm_content"), term: get("utm_term") },
      gclid: get("gclid"), fbclid: get("fbclid"),
    };
    sessionStorage.setItem("century_attr", JSON.stringify(a));
    return a;
  } catch {
    return { landingPage: typeof location !== "undefined" ? location.pathname : "/", utm: {} };
  }
}
