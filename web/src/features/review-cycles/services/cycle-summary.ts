import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";

import { workspaceDay } from "@/utils/workspace-date";

/**
 * How much of the work of a cycle is handed in, or null before it has an assessment. Completed work
 * was submitted first. Everything else is pending, a locked review too: it is not handed in.
 */
export function submissionOf(participants: readonly ReviewCycleParticipantDto[]) {
  const states = participants.flatMap((person) => person.assignments.map((work) => work.state));
  if (states.length === 0) return null;
  const submitted = states.filter((state) => state === "submitted" || state === "completed").length;
  return {
    submitted,
    total: states.length,
    pending: states.length - submitted,
    percent: Math.round((submitted / states.length) * 1000) / 10,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Whole calendar days from one "YYYY-MM-DD" to another. */
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
const days = (count: number) => (count === 1 ? "1 Day" : `${count} Days`);

/** The day of the last deadline of the stages, in Manila, or null with none. */
function lastDay({ stages }: Pick<ReviewCycleDetailDto, "stages">): string | null {
  const last = stages.flatMap((stage) => stage.deadline ?? []).toSorted().at(-1);
  return last ? workspaceDay(new Date(last)) : null;
}

/** "14 Days Remaining" for an active cycle, "Starts in 4 Days" for a scheduled one, else nothing. */
export function daysRemainingWords(
  cycle: Pick<ReviewCycleDetailDto, "state" | "stages" | "activationDate">,
  today: string,
): string | null {
  if (cycle.state === "scheduled" && cycle.activationDate) {
    const until = daysBetween(today, cycle.activationDate.slice(0, 10));
    if (until < 0) return null;
    return until === 0 ? "Starts Today" : `Starts in ${days(until)}`;
  }
  const end = cycle.state === "active" ? lastDay(cycle) : null;
  if (!end) return null;
  const left = daysBetween(today, end);
  if (left === 0) return "Due Today";
  return left > 0 ? `${days(left)} Remaining` : `${days(-left)} Overdue`;
}
