"use client";

import { CYCLE_STATUSES, REVIEW_TYPES, type ReviewCycleListRowDto } from "@pms/shared-types";
import { CalendarIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { StatusBadge } from "@/components/atoms/status-badge";
import { TableCard } from "@/components/molecules/table-card";
import { DataTable } from "@/components/organisms/data-table";
import { FilteredTable } from "@/components/organisms/filtered-table";
import { Progress } from "@/components/ui/progress";
import { TABLE_PRIMARY_LINK_CLASS } from "@/constants/table-name-link";
import {
  CYCLE_STATUS_LABELS,
  CYCLE_STATUS_TONES,
  REVIEW_TYPE_LABELS,
} from "@/constants/domain-labels";
import { formatPeriod, formatWorkspaceDate } from "@/utils/workspace-date";

const periodOf = (cycle: ReviewCycleListRowDto) => formatPeriod(cycle.evaluationStart, cycle.evaluationEnd);

/** The submitted share of a cycle, or null before it has an assessment (a draft, a scheduled cycle). */
const shareOf = ({ submittedCount, assignmentCount }: ReviewCycleListRowDto) =>
  assignmentCount === 0 ? null : (submittedCount / assignmentCount) * 100;

/** "5 of 10 submitted", the percent, and a bar. The API counts completed work as submitted too. */
function SubmissionCell({ cycle }: { cycle: ReviewCycleListRowDto }) {
  const share = shareOf(cycle);
  if (share === null) return <span className="text-muted-foreground">No assessments yet</span>;
  const percent = Math.round(share);
  return (
    <div className="grid min-w-28 gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
        {/* One text, so the count and its words stay on one line. */}
        <span className="whitespace-nowrap">{`${cycle.submittedCount} of ${cycle.assignmentCount} submitted`}</span>
        <span className="text-pms-label text-muted-foreground">{percent}%</span>
      </div>
      <Progress value={percent} aria-label={`Submitted assessments of ${cycle.name}`} />
    </div>
  );
}

export function ReviewCyclesTable({
  rows,
  isLoading = false,
  lead,
}: {
  rows: readonly ReviewCycleListRowDto[];
  isLoading?: boolean;
  /** What stands over the register. */
  lead?: ReactNode;
}) {
  const columns: ComponentProps<typeof DataTable<ReviewCycleListRowDto>>["columns"] = [
      {
        id: "name",
        heading: "Cycle Name",
        renderCell: (cycle) => (
          <div className="whitespace-normal sm:min-w-28">
            <Link
              href={cycle.state === "draft" ? `/review-cycles/${cycle.cycleId}/edit` : `/review-cycles/${cycle.cycleId}`}
              className={TABLE_PRIMARY_LINK_CLASS}
            >
              {cycle.name}
            </Link>
            {cycle.releasedAt && (
              <span className="block text-pms-label text-muted-foreground">
                Results released
              </span>
            )}
          </div>
        ),
      },
      {
        id: "type",
        heading: "Review Type",
        // The two long columns wrap, so the register fits beside the sidebar.
        renderCell: (cycle) => <span className="block min-w-24 whitespace-normal">{REVIEW_TYPE_LABELS[cycle.reviewType]}</span>,
      },
      {
        id: "period",
        heading: "Review Period",
        renderCell: (cycle) => <span className="block min-w-24 whitespace-normal">{periodOf(cycle)}</span>,
      },
      {
        id: "participants",
        heading: "Participants",
        renderCell: (cycle) => cycle.participantCount,
      },
      {
        id: "progress",
        heading: "Progress",
        renderCell: (cycle) => <SubmissionCell cycle={cycle} />,
      },
      {
        id: "deadline",
        heading: "Deadline",
        renderCell: (cycle) =>
          formatWorkspaceDate(cycle.deadline),
      },
      {
        id: "status",
        heading: "Status",
        renderCell: (cycle) => (
          <StatusBadge
            label={CYCLE_STATUS_LABELS[cycle.state]}
            tone={CYCLE_STATUS_TONES[cycle.state]}
          />
        ),
      },
  ];
  const getRowId = (cycle: ReviewCycleListRowDto) => cycle.cycleId;
  const empty = "No review cycles found.";

  // An empty or loading register has nothing to filter.
  if (isLoading || rows.length === 0) {
    return (
      <div className="grid min-w-0 gap-4">
        {lead}
        <TableCard>
          <DataTable
            caption="Review cycle register"
            rows={rows}
            isLoading={isLoading}
            getRowId={getRowId}
            emptyMessage={empty}
            columns={columns}
          />
        </TableCard>
      </div>
    );
  }

  const periods = [...new Set(rows.map(periodOf))];

  return (
    <FilteredTable
      caption="Review cycle register"
      density="compact"
      lead={lead}
      rows={rows}
      columns={columns}
      getRowId={getRowId}
      emptyMessage={empty}
      noMatchMessage="No cycles match these filters."
      searchText={(cycle) => cycle.name}
      sortDates={{ deadline: (cycle) => cycle.deadline }}
      sortValues={{
        name: (cycle) => cycle.name,
        type: (cycle) => REVIEW_TYPE_LABELS[cycle.reviewType],
        period: (cycle) => `${cycle.evaluationStart} ${cycle.evaluationEnd}`,
        participants: (cycle) => cycle.participantCount,
        progress: shareOf,
        // The order of the life of a cycle, not of the alphabet.
        status: (cycle) => CYCLE_STATUSES.indexOf(cycle.state),
      }}
      filters={[
        {
          id: "type",
          label: "Cycle review type",
          allLabel: "All Review Types",
          options: REVIEW_TYPES.map((value) => ({ value, label: REVIEW_TYPE_LABELS[value] })),
          matches: (cycle, value) => cycle.reviewType === value,
        },
        {
          id: "period",
          label: "Review period",
          allLabel: "All Dates",
          icon: <CalendarIcon aria-hidden="true" className="size-4 text-muted-foreground" />,
          options: periods.map((value) => ({ value, label: value })),
          matches: (cycle, value) => periodOf(cycle) === value,
        },
        {
          id: "state",
          label: "Cycle status",
          allLabel: "All Cycle Status",
          options: CYCLE_STATUSES.map((value) => ({ value, label: CYCLE_STATUS_LABELS[value] })),
          matches: (cycle, value) => cycle.state === value,
        },
      ]}
    />
  );
}
