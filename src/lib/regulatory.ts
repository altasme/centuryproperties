// Single source for compliance rendering (spec §5, §12.1).
import type { Project, ProjectComponent, Regulatory } from "../content/types";
import { effectiveRegulatory } from "../content/validate";

const TYPE_LABEL = { regular: "Regular", temporary: "Temporary" } as const;

export function ltsLabel(r: Regulatory): string {
  return r.ltsType === "temporary" ? "Temporary License to Sell" : "License to Sell";
}

export interface RegulatoryLine { name: string; text: string; pending: boolean }

export function componentLine(project: Pick<Project, "regulatory">, c: ProjectComponent, pendingText: string): RegulatoryLine {
  const r = effectiveRegulatory(project as Project, c);
  const parts: string[] = [];
  if (r.ltsNumber) parts.push(`${ltsLabel(r)} No. ${r.ltsNumber}${r.ltsType ? ` (${TYPE_LABEL[r.ltsType]})` : ""}`);
  if (r.aaNumber) parts.push(`Advertisement Approval No. ${r.aaNumber}`);
  const pending = !r.ltsNumber || !r.aaNumber;
  if (pending) parts.push(pendingText);
  return { name: c.name, text: parts.join(" · "), pending };
}

// One line per distinct registration: components that inherit the project's numbers share one line.
export function projectLines(project: Project & { components: ProjectComponent[] }, pendingText: string): RegulatoryLine[] {
  const lines: RegulatoryLine[] = [];
  const inherit = project.components.filter((c) => c.regulatoryScope === "inherit_project");
  if (inherit.length) {
    const l = componentLine(project, inherit[0], pendingText);
    lines.push({ ...l, name: `${project.officialName} (${inherit.map((c) => c.name).join(", ")})` });
  }
  for (const c of project.components.filter((c) => c.regulatoryScope === "own")) {
    lines.push(componentLine(project, c, pendingText));
  }
  return lines;
}
