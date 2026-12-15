import type { ReviewDetailDto } from "@pms/shared-types";
import { BriefcaseBusinessIcon, CalendarIcon, ClipboardListIcon, RefreshCwIcon, UserRoundIcon } from "lucide-react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { FactsCard, type Fact } from "@/components/molecules/facts-card";
import {
  EVALUATION_STATUS_LABELS,
  EVALUATION_STATUS_TONES,
  EVALUATOR_TYPE_LABELS,
} from "@/constants/domain-labels";
import { formatWorkspaceDate } from "@/utils/workspace-date";

/** A cycle that ended says how it ended. One that has not started is "not active". */
function cycleWords(state: ReviewDetailDto["cycleState"]): string {
  return `The cycle is ${state === "completed" || state === "cancelled" ? state : "not active"}.`;
}

/** What holds the caller back now, or null when nothing does. The page shows it by the actions. */
export function readOnlyReason(review: ReviewDetailDto): string | null {
  const { canEdit, cycleState, state, waitingFor, response, perspective, isAssignedToCaller, isRestricted } = review;
  if (canEdit) {
    return waitingFor
      ? `Waiting for the ${EVALUATOR_TYPE_LABELS[waitingFor]} stage. You can save a draft, and submit after that stage is submitted.`
      : null;
  }
  // The facts card names the cycle alone: whatever holds the reader back, an ended cycle is said here.
  const ended = cycleState === "active" ? "" : ` ${cycleWords(cycleState)}`;
  if ((perspective === "peer" || perspective === "upward") && !isAssignedToCaller) {
    return `The answers of this perspective are anonymous. They show only in the results, pooled.${ended}`;
  }
  if (isRestricted) return `This response is restricted by the review confidentiality settings.${ended}`;
  if (cycleState !== "active") return `${cycleWords(cycleState)} This review cannot be changed.`;
  if (state === "locked") {
    return waitingFor ? `Waiting for the ${EVALUATOR_TYPE_LABELS[waitingFor]} stage.` : "Waiting for an earlier stage.";
  }
  if (state === "submitted" || state === "completed") return "This review is submitted. It cannot be changed.";
  return response?.status === "submitted"
    ? "Only the evaluator can change this review. These are the answers of the last submitted version."
    : "Only the evaluator can change this review. Answers show after it is submitted.";
}

/** The reviewer and the review type show here only where no stage card names them. */
function factsOf(review: ReviewDetailDto): Fact[] {
  const facts: Fact[] = [
    { label: "Department", value: review.subjectDepartment ?? "Not set", icon: BriefcaseBusinessIcon },
    { label: "Review Cycle", value: review.cycleName, icon: RefreshCwIcon },
    { label: "Due Date", value: <span className="whitespace-nowrap">{formatWorkspaceDate(review.deadline)}</span>, icon: CalendarIcon },
    {
      label: "Status",
      value: review.isOverdue ? (
        <StatusBadge label="Overdue" tone="alert" />
      ) : (
        <StatusBadge label={EVALUATION_STATUS_LABELS[review.state]} tone={EVALUATION_STATUS_TONES[review.state]} />
      ),
    },
  ];
  if (review.stages.length > 0) return facts;
  return [
    ...facts,
    { label: "Reviewer", value: review.evaluatorName, icon: UserRoundIcon },
    { label: "Review Type", value: EVALUATOR_TYPE_LABELS[review.perspective], icon: ClipboardListIcon },
  ];
}

/** Who is reviewed, in which cycle, and where the review stands. */
export function ReviewSummary({ review }: { review: ReviewDetailDto }) {
  return (
    <section aria-label="Review summary" className="grid min-w-0 gap-3">
      <FactsCard employee={{ name: review.subjectName, position: review.subjectPosition }} facts={factsOf(review)} isOneRow={review.stages.length > 0} />
      {review.reopenReason && <p className="text-pms-body wrap-break-word">{`Reopened by HR: ${review.reopenReason}`}</p>}
    </section>
  );
}
