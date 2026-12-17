import type { EvaluationStatus, ReviewCycleParticipantDto } from "@pms/shared-types";

type CycleAssignment = ReviewCycleParticipantDto["assignments"][number];

const isDone = ({ state }: CycleAssignment) => state === "submitted" || state === "completed";
const isUnderWay = (work: CycleAssignment) => isDone(work) || work.state === "in_progress";

/** Where a reviewee stands over all stages. A locked review beside an open one does not make them locked. */
export function overallStatusOf(assignments: readonly CycleAssignment[]): EvaluationStatus {
  if (assignments.length === 0) return "not_started";
  if (assignments.every((work) => work.state === "completed")) return "completed";
  if (assignments.some(isUnderWay)) return "in_progress";
  return assignments.every((work) => work.state === "locked") ? "locked" : "not_started";
}

/** The pill and the count of one stage of one reviewee, or null where the stage has no review for them. */
export function stageCellOf(assignments: readonly CycleAssignment[]) {
  if (assignments.length === 0) return null;
  const submitted = assignments.filter(isDone).length;
  // With every review handed in the stage is done. With only some, it is still under way.
  const whole = submitted === assignments.length;
  const state: EvaluationStatus = whole
    ? assignments.every((work) => work.state === "completed")
      ? "completed"
      : "submitted"
    : overallStatusOf(assignments);
  return { state, isOverdue: assignments.some((work) => work.isOverdue), submitted, total: assignments.length };
}

const isAnonymous = ({ perspective }: CycleAssignment) => perspective === "peer" || perspective === "upward";

/**
 * The different people who assess a reviewee. A named person counts once. The API masks the names of
 * peers and direct reports, and each of their reviews is one person.
 */
export function evaluatorCountOf(assignments: readonly CycleAssignment[]): number {
  const named = new Set(assignments.filter((work) => !isAnonymous(work)).map((work) => work.evaluatorName));
  return named.size + assignments.filter(isAnonymous).length;
}
