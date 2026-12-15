// Responsive image. Image labels (artist's render, actual photo) were removed at the client's request.
import type { CSSProperties } from "react";
import { getContent, getMedia } from "../../content/getContent";
import type { MediaCategory } from "../../content/types";
import { mediaBase } from "../../content/mediaUrl";

const RENDER: MediaCategory[] = ["aerial", "exterior_render", "interior_render", "masterplan", "amenity"];
export const isRendering = (c: MediaCategory) => RENDER.includes(c);

interface Props {
  id: string | null | undefined;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
  style?: CSSProperties;
  altOverride?: string;
}

export function srcSet(id: string): string {
  const m = getMedia(id);
  return m ? m.widths.map((w) => `${mediaBase(id)}/${id}-${w}.webp ${w}w`).join(", ") : "";
}
export function src(id: string, max = 1200): string {
  const m = getMedia(id);
  if (!m) return "";
  const w = [...m.widths].reverse().find((x) => x <= max) ?? m.widths[0];
  return `${mediaBase(id)}/${id}-${w}.webp`;
}

export function ResponsiveImage({ id, sizes = "100vw", className = "", imgClassName = "", priority, fit = "cover", style, altOverride }: Props) {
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
    </div>
  );
}
