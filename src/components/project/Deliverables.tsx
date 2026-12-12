import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { DeliverableTable } from "../../content/types";

export function Deliverables({ table }: { table: DeliverableTable | null }) {
  const [open, setOpen] = useState(false);
  if (!table) return null;
  return (
    <section className="pb-16 lg:pb-24 bg-[color:var(--p-tint)]" aria-label={table.title}>
      <div className="container-x">
        <div className="rounded-[18px] bg-white ring-1 ring-black/8">
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-16 w-full items-center justify-between gap-4 px-6 text-left">
            <span className="font-display text-[22px] text-ink lg:text-[26px]">{table.title}</span>
            <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {open && (
            <div className="overflow-x-auto border-t border-black/8 px-2 pb-4 lg:px-4">
              <table className="w-full min-w-[560px] text-left text-[14.5px]">
                {table.columns.some(Boolean) && (
                  <thead><tr>{table.columns.map((c, i) => <th key={i} scope="col" className="px-4 pb-2 pt-4 font-semibold text-ink">{c}</th>)}</tr></thead>
                )}
                {table.groups.map((g) => (
                  <tbody key={g.heading}>
                    <tr><th colSpan={table.columns.length} scope="colgroup" className="eyebrow px-4 pb-2 pt-5 !text-[11.5px] text-[color:var(--p-accent)]">{g.heading}</th></tr>
                    {g.rows.map((r) => (
                      <tr key={r[0]} className="border-t border-black/6">
                        {r.map((cell, i) => i === 0
                          ? <th key={i} scope="row" className="px-4 py-2.5 font-medium text-muted">{cell}</th>
                          : <td key={i} className="px-4 py-2.5 text-ink">{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
