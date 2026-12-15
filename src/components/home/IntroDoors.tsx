import { useEffect } from "react";
import { getContent } from "../../content/getContent";

// "Two doors" opening on the home page. Whether it plays is decided by a tiny script in index.html
// before first paint (home only, once per visit, never with reduced motion). The markup is always
// prerendered but stays display:none unless <html data-intro="play">, so crawlers and no-JS visitors never see it.
export function IntroDoors() {
  const b = getContent().brand;
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.intro !== "play") return;
    const end = () => { d.dataset.intro = "done"; };
    const skip = () => {
      if (d.dataset.intro !== "play") return;
      d.dataset.intro = "out";
      window.setTimeout(end, 220);
    };
    const t = window.setTimeout(end, 2300);
    const evts = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    evts.forEach((e) => window.addEventListener(e, skip, { passive: true }));
    return () => {
      window.clearTimeout(t);
      evts.forEach((e) => window.removeEventListener(e, skip));
      if (d.dataset.intro === "play" || d.dataset.intro === "out") end();
    };
  }, []);
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__door intro__door--l" />
      <div className="intro__door intro__door--r" />
      <div className="intro__seam" />
      <div className="intro__logo">
        <img src="/brand/lockup.webp" width="900" height="251" alt="" decoding="async" />
        <span>{b.division}</span>
      </div>
    </div>
  );
}
