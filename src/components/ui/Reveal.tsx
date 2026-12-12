// Fade and rise 12px on first reveal, once. Prerendered HTML stays visible without JS.
import { useEffect, useRef, useState, type ReactNode, type ElementType } from "react";

export function Reveal({ children, as: Tag = "div", className = "", delay = 0 }: { children: ReactNode; as?: ElementType; className?: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [cls, setCls] = useState("");
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already visible: no animation
    setCls("reveal");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setTimeout(() => setCls("reveal is-in"), delay); io.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return <Tag ref={ref} className={`${cls} ${className}`}>{children}</Tag>;
}
