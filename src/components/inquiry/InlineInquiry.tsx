// Inline (non-prompt) enquiry form for the home band, project pages and Contact. Same form, same API, manual trigger.
import { lazy, Suspense, useState } from "react";
import { getContent, fill } from "../../content/getContent";
import type { Trigger } from "../../lib/inquiry/InquiryContext";

const InquiryForm = lazy(() => import("./InquiryForm").then((m) => ({ default: m.InquiryForm })));

interface Props {
  trigger: Trigger;
  projectSlug: string | null;
  componentSlug?: string | null;
  projectName?: string | null;
  heading: string;
  body: string;
  submitLabel: string;
  id?: string;
}

export function InlineInquiry({ trigger, projectSlug, componentSlug, projectName, heading, body, submitLabel, id }: Props) {
  const c = getContent();
  const [done, setDone] = useState<string | null>(null);
  return (
    <div id={id} className="rounded-lg bg-white p-6 text-ink shadow-[0_18px_40px_-24px_rgba(4,71,63,0.45)] sm:p-8">
      {done ? (
        <div role="status" aria-live="polite">
          <p className="font-display text-[26px] leading-snug text-teal">{done}</p>
        </div>
      ) : (
        <>
          <h3 className="text-[26px] leading-tight sm:text-[30px]">{heading}</h3>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">{body}</p>
          <div className="mt-6 min-h-[330px]">
            <Suspense fallback={null}>
              <InquiryForm trigger={trigger} projectSlug={projectSlug} componentSlug={componentSlug} submitLabel={submitLabel}
                onSuccess={(firstName, pName) => setDone(
                  projectSlug === null && !pName
                    ? c.prompt.successGeneral.replace("{firstName}", firstName)
                    : fill(c.prompt.success, { firstName, projectName: pName ?? projectName ?? "" }),
                )} />
            </Suspense>
          </div>
        </>
      )}
    </div>
  );
}
