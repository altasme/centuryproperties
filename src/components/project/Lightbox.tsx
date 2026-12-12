import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getContent, getMedia } from "../../content/getContent";
import { useInquiry } from "../../lib/inquiry/InquiryContext";
import { MediaLabel, src, srcSet } from "../ui/ResponsiveImage";

export function Lightbox({ ids, index, onIndex, onClose, zoomable }: { ids: string[]; index: number; onIndex: (i: number) => void; onClose: () => void; zoomable?: boolean }) {
  const t = getContent().project;
  const { block } = useInquiry();
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const m = getMedia(ids[index]);
  const many = ids.length > 1;
  const go = (d: number) => { setZoom(false); onIndex((index + d + ids.length) % ids.length); };

  useEffect(() => {
    const release = block();
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    return () => { release(); document.body.style.overflow = ""; prev?.focus(); };
  }, [block]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && many) go(1);
      else if (e.key === "ArrowLeft" && many) go(-1);
      else if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!m) return null;
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={m.alt} className="fixed inset-0 z-[70] flex flex-col bg-[#0b0f0d]/96 text-white motion-safe:animate-[fade_200ms_ease-out]"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touch.current == null || zoom) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50 && many) go(dx < 0 ? 1 : -1); touch.current = null; }}>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-[14px] text-white/70">{many ? `${index + 1} / ${ids.length}` : ""}</span>
        <button onClick={onClose} aria-label={t.lightbox.close} className="inline-flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/10"><X className="h-6 w-6" aria-hidden="true" /></button>
      </div>
      <div className={`relative flex flex-1 items-center justify-center px-2 ${zoom ? "overflow-auto" : "overflow-hidden"}`}>
        <div className="relative max-h-full">
          <img src={src(ids[index], 1920)} srcSet={srcSet(ids[index])} sizes="100vw" alt={m.alt}
            onClick={() => zoomable && setZoom((z) => !z)}
            className={`${zoom ? "max-w-none cursor-zoom-out" : `max-h-[calc(100svh-180px)] max-w-full object-contain ${zoomable ? "cursor-zoom-in" : ""}`} ${m.category === "floor_plan" ? "bg-white" : ""}`}
            style={zoom ? { width: Math.min(m.width * 1.6, 2400) } : undefined} />
          {!zoom && <MediaLabel category={m.category} />}
        </div>
        {many && <>
          <button onClick={() => go(-1)} aria-label={t.lightbox.prev} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex"><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>
          <button onClick={() => go(1)} aria-label={t.lightbox.next} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex"><ChevronRight className="h-6 w-6" aria-hidden="true" /></button>
        </>}
      </div>
      <p className="mx-auto max-w-3xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-center text-[14.5px] leading-snug text-white/85">{m.caption ?? m.alt}</p>
    </div>
  );
}
