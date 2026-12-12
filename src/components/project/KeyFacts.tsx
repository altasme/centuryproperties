import type { KeyFact } from "../../content/types";

export function KeyFacts({ facts }: { facts: KeyFact[] }) {
  if (!facts.length) return null;
  return (
    <section className="border-b border-line bg-white" aria-label="Key facts">
      <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-5 py-7 lg:grid-flow-col lg:auto-cols-fr lg:gap-0 lg:py-8">
        {facts.map((f, i) => (
          <div key={f.label} className={`lg:px-6 ${i === 0 ? "lg:pl-0" : "lg:border-l lg:border-line"}`}>
            <dt className="text-[14.5px] text-muted">{f.label}</dt>
            <dd className="mt-1 font-display text-[22px] leading-snug text-teal">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
