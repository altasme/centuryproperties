import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PublicProject } from "../../content/getContent";
import { getContent } from "../../content/getContent";
import { projectLines } from "../../lib/regulatory";

export function RegulatoryPanel({ project: p }: { project: PublicProject }) {
  const t = getContent().project;
  const [open, setOpen] = useState(false);
  const lines = projectLines(p as never);
  const completion = [p.completionText, ...p.components.map((c) => c.completionText && `${c.name}: ${c.completionText}`)].filter(Boolean) as string[];
  const [first, ...rest] = lines;
  if (!first && !completion.length && !p.developerLine) return null;
  const Line = ({ l }: { l: NonNullable<typeof first> }) => (
    <li className="text-[14px] leading-relaxed text-ink/80"><span className="font-semibold text-ink">{l.name}:</span> {l.text}</li>
  );
  return (
    <section className="border-t border-line bg-white py-10" aria-labelledby="reg-h">
      <div className="container-x">
        <div className="flex items-center justify-between gap-4">
          <h2 id="reg-h" className="font-sans text-[16px] font-semibold text-teal">{t.regulatoryHeading}</h2>
          {rest.length + completion.length > 0 && (
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="reg-more" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-stone lg:hidden">
              <ChevronDown className={`h-5 w-5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" /><span className="sr-only">{t.regulatoryHeading}</span>
            </button>
          )}
        </div>
        {first && <ul className="mt-4 space-y-2"><Line l={first} /></ul>}
        <div id="reg-more" className={`${open ? "block" : "hidden"} lg:block`}>
          <ul className="mt-2 space-y-2">{rest.map((l) => <Line key={l.name} l={l} />)}</ul>
          <p className="mt-4 text-[14px] text-muted">{p.developerLine}</p>
          {completion.map((c) => <p key={c} className="mt-1 text-[14px] text-muted">{c}</p>)}
        </div>
      </div>
    </section>
  );
}
