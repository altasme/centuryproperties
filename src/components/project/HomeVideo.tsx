// Developer video for a homes tab. Plays only on request (no autoload), so it costs nothing until opened.
import { useState } from "react";
import { Play } from "lucide-react";
import { getContent } from "../../content/getContent";
import type { HomesTab } from "../../content/types";
import { ResponsiveImage } from "../ui/ResponsiveImage";

export function HomeVideo({ video }: { video: NonNullable<HomesTab["video"]> }) {
  const t = getContent().project.video;
  const [on, setOn] = useState(false);
  return (
    <figure className="mx-auto w-full max-w-[320px] lg:mx-0">
      <div className="relative aspect-[9/16] overflow-hidden rounded-lg bg-[color:var(--p-deep)]">
        {on ? (
          <video src={video.src} controls autoPlay playsInline preload="auto" className="absolute inset-0 h-full w-full bg-black object-cover" aria-label={video.alt} />
        ) : (
          <button onClick={() => setOn(true)} aria-label={`${t.play}: ${video.title}`} className="group absolute inset-0 block h-full w-full text-left">
            {video.posterMediaId
              ? <ResponsiveImage id={video.posterMediaId} sizes="320px" label={false} className="absolute inset-0" />
              : <img src={video.poster ?? ""} alt="" width="540" height="960" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
            <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/15" aria-hidden="true" />
            <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-cp-green shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3">
        <p className="text-[16px] font-semibold text-ink">{video.title}</p>
        <p className="mt-0.5 text-[14px] text-muted">{t.note}</p>
      </figcaption>
    </figure>
  );
}
