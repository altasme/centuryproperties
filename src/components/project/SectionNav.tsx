import { useEffect, useRef, useState } from "react";
import { getContent } from "../../content/getContent";
import { useCaptured } from "../../lib/inquiry/useVisitor";
import { useInquiry } from "../../lib/inquiry/InquiryContext";

export interface NavItem { id: string; label: string }

export function SectionNav({ items, projectSlug }: { items: NavItem[]; projectSlug: string }) {
  const t = getContent();
  const { openPrompt } = useInquiry();
  const captured = useCaptured();
  const [active, setActive] = useState(items[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    // Centre the active chip inside the chip row only. scrollIntoView would also move the page itself
    // (it honours the page's scroll padding), which nudged the page back up while the visitor scrolled.
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!list || !chip) return;
    const l = list.getBoundingClientRect(), c = chip.getBoundingClientRect();
    list.scrollTo({ left: list.scrollLeft + (c.left - l.left) - (l.width - c.width) / 2, behavior: "auto" });
  }, [active]);

  return (
    <nav aria-label="Sections" className="sticky top-[var(--header-h)] z-40 border-b border-line bg-white">
      <div className="container-x flex items-center gap-4">
        <ul ref={listRef} className="no-scrollbar -mx-1 flex flex-1 gap-1 overflow-x-auto py-2.5 lg:gap-2">
          {items.map((i) => (
            <li key={i.id} data-id={i.id}>
              <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-4 text-[14.5px] font-medium transition lg:rounded-none lg:px-3 ${active === i.id ? "bg-[color:var(--p-tint)] text-[color:var(--p-deep)] lg:bg-transparent" : "text-muted hover:text-ink"}`}>
                {i.label}
                <span className={`absolute inset-x-3 -bottom-2.5 hidden h-[2px] bg-[color:var(--p-accent)] transition-transform duration-300 lg:block ${active === i.id ? "scale-x-100" : "scale-x-0"}`} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        {!captured && (
        <button onClick={(e) => openPrompt({ trigger: "cta_nav", projectSlug, opener: e.currentTarget })}
          className="hidden min-h-11 shrink-0 items-center rounded-md bg-cp-green px-5 text-[14.5px] font-semibold text-white transition hover:bg-cp-green-hover md:inline-flex">
          {t.nav.cta}
        </button>
        )}
      </div>
    </nav>
  );
}
