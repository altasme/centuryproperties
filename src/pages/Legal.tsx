import { getContent } from "../content/getContent";
import { Seo } from "../lib/seo";
import { Placeholder } from "../components/ui/Placeholder";

function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const t = getContent();
  const page = t.legal[kind];
  return (
    <>
      <Seo title={`${page.heading} | ${t.seo.siteName}`} description={page.sections[0].body} path={`/${kind}`} />
      <article className="container-x max-w-3xl pb-24 pt-12">
        {/* The client approved the Privacy Policy on 2026-12-16; only the Terms page still carries the draft notice (PH-04). */}
        {kind === "terms" && (
          <Placeholder id="PH-04" className="mb-8 rounded-xl bg-[#FFF4E0] px-4 py-3 text-[14.5px] font-medium text-[#7A4A06] ring-1 ring-[#E9C98C]">{t.legal.draftBanner}</Placeholder>
        )}
        <h1 className="text-[44px] leading-tight lg:text-[56px]">{page.heading}</h1>
        <div className="mt-10 space-y-8">
          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-[24px]">{s.heading}</h2>
              <p className="mt-2 text-[16.5px] leading-relaxed text-ink/80">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}

export const Privacy = () => <LegalPage kind="privacy" />;
export const Terms = () => <LegalPage kind="terms" />;
