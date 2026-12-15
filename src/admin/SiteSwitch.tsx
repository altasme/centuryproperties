import type { Site } from "./api";

/** The main admin's Website 1 / Website 2 switch. Site admins only ever have one website, so nothing shows for them. */
export function SiteSwitch({ sites, value, onChange }: { sites: Site[]; value: string; onChange: (id: string) => void }) {
  if (sites.length < 2) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <span className="text-[14px] font-semibold text-muted">Website</span>
      <div role="tablist" aria-label="Website" className="inline-flex rounded-xl border border-line bg-white p-1 shadow-sm">
        {sites.map((s) => (
          <button key={s.id} role="tab" aria-selected={s.id === value} onClick={() => onChange(s.id)}
            className={`rounded-lg px-4 py-2 text-[14px] font-semibold transition ${s.id === value ? "bg-teal text-white" : "text-ink hover:bg-ground"}`}>
            {s.host}
          </button>
        ))}
      </div>
    </div>
  );
}
