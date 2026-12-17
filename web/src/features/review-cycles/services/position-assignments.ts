import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import type { CycleDraft } from "@/features/review-cycles/services/cycle-draft";

type Employee = ReviewCycleOptionsDto["employees"][number];

export interface PositionGroup {
  /** Null for the people with no position. */
  position: string | null;
  people: readonly Employee[];
}

/** The template choices of a draft, as Evaluation Setup edits them. */
export type TemplateChoices = Pick<CycleDraft, "kpiChoices" | "kpiPositionChoices" | "behavioralPositionChoices">;

interface NamedTemplate {
  templateId: string;
  name: string | null;
  version: number;
}

/**
 * The options of one list of templates: name and version. Two that still read the same also show the
 * start of their id, so HR can tell them apart.
 */
export function templateOptions(templates: readonly NamedTemplate[]): { value: string; label: string }[] {
  const named = templates.map(({ templateId, name, version }) => ({
    value: templateId,
    label: `${name ?? `Template ${templateId.slice(0, 8)}`} · v${version}`,
  }));
  const isShared = (label: string) => named.filter((other) => other.label === label).length > 1;
  return named.map(({ value, label }) => ({ value, label: isShared(label) ? `${label} · ${value.slice(0, 8)}` : label }));
}

/** How a choice is kept by position. An empty text stands for the people with none. */
export const positionKey = (position: string | null) => position ?? "";

/** The people of each position, in the order of the names. Those with no position stand last. */
export function positionsOf(people: readonly Employee[]): PositionGroup[] {
  const groups = new Map<string, Employee[]>();
  for (const person of people) {
    const key = positionKey(person.position);
    groups.set(key, [...(groups.get(key) ?? []), person]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => Number(a === "") - Number(b === "") || a.localeCompare(b))
    .map(([key, members]) => ({ position: key === "" ? null : key, people: members }));
}

/** How many people hold a choice of their own that differs from the choice of their position. */
export function customizedCount(
  people: readonly Employee[],
  personalChoices: Readonly<Record<string, string>>,
  positionChoice: string | undefined,
): number {
  return people.filter(({ employeeId }) => {
    const own = personalChoices[employeeId];
    return Boolean(own) && own !== positionChoice;
  }).length;
}
