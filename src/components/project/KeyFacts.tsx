import type { KeyFact } from "../../content/types";
import { Reveal } from "../ui/Reveal";

export function KeyFacts({ facts }: { facts: KeyFact[] }) {
  if (!facts.length) return null;
  return (
    <section className="border-b border-black/8 bg-white">
      <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4 lg:py-14">
        {facts.map((f, i) => (
          <Reveal key={f.label} delay={i * 80} className="lg:border-l lg:border-black/10 lg:pl-8 first:lg:border-0 first:lg:pl-0">
            <dt className="sr-only">{f.label}</dt>
            <dd className="numeral text-[44px] leading-none text-[color:var(--p-accent)] lg:text-[60px]">{f.value}</dd>
            <dd className="mt-3 max-w-[16rem] text-[15px] leading-snug text-muted">{f.label}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
