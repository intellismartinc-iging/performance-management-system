import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { matchKpi } from "@/features/review-cycles/services/cycle-draft";
import {
  customizedCount,
  positionKey,
  templateOptions,
  type PositionGroup,
  type TemplateChoices,
} from "@/features/review-cycles/services/position-assignments";

interface PositionSummaryInput {
  group: PositionGroup;
  kpiTemplates: ReviewCycleOptionsDto["kpiTemplates"];
  behavioralTemplates: ReviewCycleOptionsDto["behavioralTemplates"];
  choices: TemplateChoices;
  usesGoals: boolean;
  usesBehavioral: boolean;
}

const NOT_CHOSEN = "Not chosen";
const NONE_PUBLISHED = "No published template";

/** The words for the chosen template among those that can be chosen. */
function wordsOf(options: readonly { value: string; label: string }[], chosenId: string | undefined): string {
  if (options.length === 0) return NONE_PUBLISHED;
  return options.find((option) => option.value === chosenId)?.label ?? NOT_CHOSEN;
}

/**
 * What a position is evaluated with, as the review step says it. A component that the cycle leaves
 * out has no line. The one published KPI template of a position counts as chosen: the server matches it.
 */
export function templatesOfPosition({ group, kpiTemplates, behavioralTemplates, choices, usesGoals, usesBehavioral }: PositionSummaryInput) {
  const key = positionKey(group.position);
  const match = matchKpi(kpiTemplates, group.position);
  const matches = match.kind === "choose" ? match.templates : match.kind === "matched" ? [match.template] : [];
  const kpiId = match.kind === "matched" ? match.template.templateId : choices.kpiPositionChoices[key];
  return {
    goals: usesGoals ? wordsOf(templateOptions(matches), kpiId) : null,
    behavioral: usesBehavioral ? wordsOf(templateOptions(behavioralTemplates), choices.behavioralPositionChoices[key]) : null,
    // Only a position with several KPI templates has choices of single people.
    customized:
      usesGoals && match.kind === "choose" ? customizedCount(group.people, choices.kpiChoices, choices.kpiPositionChoices[key]) : 0,
  };
}
