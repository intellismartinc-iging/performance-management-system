import type { StageDraft, StageKind } from "@/features/review-cycles/services/cycle-draft";

/** The order of the stages of a cycle, which is the order they unlock in (Rev-003). HR comes last. */
export const STAGE_ORDER: readonly StageKind[] = ["self", "manager", "peer", "upward", "hr"];

/** Adds or removes an optional stage, and keeps the order. */
export function toggled(stages: readonly StageDraft[], perspective: StageKind, isIncluded: boolean): StageDraft[] {
  const others = stages.filter((stage) => stage.perspective !== perspective);
  const next = isIncluded ? [...others, { perspective, deadline: "", evaluatorId: "" }] : others;
  return next.toSorted((a, b) => STAGE_ORDER.indexOf(a.perspective) - STAGE_ORDER.indexOf(b.perspective));
}
