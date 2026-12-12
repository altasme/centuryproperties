// Responsive image with automatic "Artist's perspective" / "Actual photo" labels (spec §6.4, §12.4).
import type { CSSProperties } from "react";
import { getContent, getMedia } from "../../content/getContent";
import type { MediaCategory } from "../../content/types";

const RENDER: MediaCategory[] = ["aerial", "exterior_render", "interior_render", "masterplan", "amenity"];
export const isRendering = (c: MediaCategory) => RENDER.includes(c);

interface Props {
  id: string | null | undefined;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  label?: boolean | "top-left" | "bottom-left" | "bottom-right";
  fit?: "cover" | "contain";
  style?: CSSProperties;
  altOverride?: string;
  labelClass?: string;
}

export function srcSet(id: string): string {
  const m = getMedia(id);
  return m ? m.widths.map((w) => `/images/${id}-${w}.webp ${w}w`).join(", ") : "";
}
export function src(id: string, max = 1200): string {
  const m = getMedia(id);
  if (!m) return "";
  const w = [...m.widths].reverse().find((x) => x <= max) ?? m.widths[0];
  return `/images/${id}-${w}.webp`;
}

export function MediaLabel({ category, position = "bottom-left", posClass }: { category: MediaCategory; position?: "top-left" | "bottom-left" | "bottom-right"; posClass?: string }) {
  const t = getContent().project;
  const text = isRendering(category) ? t.artistLabel : category === "actual_photo" ? t.photoLabel : null;
  if (!text) return null;
  const pos = posClass ?? { "top-left": "left-3 top-3", "bottom-left": "left-3 bottom-3", "bottom-right": "right-3 bottom-3" }[position];
  return (
    <span className={`pointer-events-none absolute ${pos} z-[1] rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-medium tracking-wide text-white backdrop-blur-sm`}>
      {text}
    </span>
  );
}

export function ResponsiveImage({ id, sizes = "100vw", className = "", imgClassName = "", priority, label = true, fit = "cover", style, altOverride, labelClass }: Props) {
  const m = getMedia(id);
  if (!m || !id) return null;
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative "}overflow-hidden ${className}`} style={style}>
      <img
        src={src(id)}
        srcSet={srcSet(id)}
        sizes={sizes}
        width={m.width}
        height={m.height}
        alt={altOverride ?? m.alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        {...(priority ? { fetchpriority: "high" } : {})}
        className={`h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"} ${imgClassName}`}
      />
      {label && <MediaLabel category={m.category} position={label === true ? "bottom-left" : label} posClass={labelClass} />}
    </div>
  );
}
