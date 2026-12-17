"use client";

import type { EvaluatorType, ReviewCycleParticipantDto } from "@pms/shared-types";
import Link from "next/link";
import { Fragment } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EVALUATION_STATUS_LABELS, EVALUATION_STATUS_TONES } from "@/constants/domain-labels";
import { STAGE_WORDS } from "@/features/review-cycles/services/stage-content";
import { stageCellOf } from "@/features/review-cycles/services/stage-status";

export interface ReopenTarget {
  person: ReviewCycleParticipantDto;
  assignmentId: string;
}

interface ProgressStageCellProps {
  person: ReviewCycleParticipantDto;
  perspective: EvaluatorType;
  /** Given while the cycle is open to changes: a submitted review then offers a reopening. */
  onReopen?: (target: ReopenTarget) => void;
}

/** One stage of one reviewee: where it stands, how many reviews are in, and what can be done with them. */
export function ProgressStageCell({ person, perspective, onReopen }: ProgressStageCellProps) {
  const work = person.assignments.filter((assignment) => assignment.perspective === perspective);
  const cell = stageCellOf(work);
  if (!cell) return <span className="text-muted-foreground">Not applicable</span>;

  // The API masks the names of peers and direct reports. The self review is the reviewee's own.
  const hasNames = perspective === "manager" || perspective === "hr";
  const names = work.map((assignment) => assignment.evaluatorName).join(", ");
  const badge = cell.isOverdue
    ? <StatusBadge label="Overdue" tone="alert" />
    : <StatusBadge label={EVALUATION_STATUS_LABELS[cell.state]} tone={EVALUATION_STATUS_TONES[cell.state]} />;

  return (
    <div className="grid justify-items-start gap-1">
      {cell.submitted > 0 ? (
        <DropdownMenu>
          {/* Expand the hit area while keeping the badge and the count in their usual positions. */}
          <DropdownMenuTrigger
            className="relative inline-flex max-w-full cursor-pointer rounded-pms-tag after:absolute after:start-0 after:top-1/2 after:h-full after:w-full after:min-h-pms-touch after:min-w-pms-touch after:-translate-y-1/2 hover:[&_[data-slot=badge]]:border-current"
            aria-label={`Actions for the ${STAGE_WORDS[perspective].title} of ${person.name}`}
          >
            {badge}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {hasNames && <p className="px-2 py-1 text-pms-label text-muted-foreground">{names}</p>}
            {work.map((assignment, index) => {
              if (assignment.state !== "submitted" && assignment.state !== "completed") return null;
              const number = work.length > 1 ? ` ${index + 1}` : "";
              return (
                <Fragment key={assignment.assignmentId}>
                  <DropdownMenuItem render={<Link href={`/reviews/${assignment.assignmentId}?from=cycle`} />}>
                    {`View response${number}`}
                  </DropdownMenuItem>
                  {onReopen && !person.isCaller && assignment.state === "submitted" && (
                    <DropdownMenuItem onClick={() => onReopen({ person, assignmentId: assignment.assignmentId })}>
                      {`Reopen review${number}`}
                    </DropdownMenuItem>
                  )}
                </Fragment>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : badge}
      {perspective !== "self" && (
        <span className="text-pms-label font-normal whitespace-nowrap text-muted-foreground">{`${cell.submitted} of ${cell.total} submitted`}</span>
      )}
      {hasNames && <span className="sr-only">{`Reviewer: ${names}`}</span>}
    </div>
  );
}
