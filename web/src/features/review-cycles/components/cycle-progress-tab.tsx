"use client";

import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";

import { StatusBadge } from "@/components/atoms/status-badge";
import { FilteredTable } from "@/components/organisms/filtered-table";
import { EVALUATION_STATUS_LABELS, EVALUATION_STATUS_TONES } from "@/constants/domain-labels";
import { ProgressStageCell, type ReopenTarget } from "@/features/review-cycles/components/progress-stage-cell";
import { peopleFilters } from "@/features/review-cycles/services/people-filters";
import { STAGE_WORDS } from "@/features/review-cycles/services/stage-content";
import { overallStatusOf } from "@/features/review-cycles/services/stage-status";

export type { ReopenTarget };

interface CycleProgressTabProps {
  cycle: ReviewCycleDetailDto;
  participants: readonly ReviewCycleParticipantDto[];
  /** Given while the cycle is open to changes: a submitted review then offers a reopening. */
  onReopen?: (target: ReopenTarget) => void;
  /** What the list keeps its state under: one cycle. */
  listKey?: string;
}

/** The text columns wrap, so the stage columns fit beside them. */
const WRAP_CLASS = "block min-w-20 whitespace-normal";

/** Each reviewee against each stage of the cycle. */
export function CycleProgressTab({ cycle, participants, onReopen, listKey }: CycleProgressTabProps) {
  // Before the launch there is no assessment, so there is no grid to read.
  if (participants.every((person) => person.assignments.length === 0)) {
    return (
      <p className="rounded-pms-card border border-border bg-card p-4 text-center text-pms-body text-muted-foreground">
        {cycle.state === "cancelled" ? "No assessments were made." : "Assessments open when the cycle launches."}
      </p>
    );
  }
  const stages = [...new Set(cycle.stages.toSorted((a, b) => a.sortOrder - b.sortOrder).map((stage) => stage.perspective))];

  return (
    <FilteredTable
      caption="Progress of the cycle"
      listKey={listKey}
      density="compact"
      rows={participants}
      getRowId={(person) => person.participantId}
      searchText={(person) => person.name}
      emptyMessage="This cycle has no reviewees."
      noMatchMessage="No reviewees match these filters."
      filters={peopleFilters(participants, (person) => person)}
      columns={[
        { id: "name", heading: "Reviewee", renderCell: (person) => <span className={`${WRAP_CLASS} font-semibold`}>{person.name}</span> },
        { id: "department", heading: "Department", renderCell: (person) => <span className={WRAP_CLASS}>{person.department ?? "Not set"}</span> },
        { id: "position", heading: "Position", renderCell: (person) => <span className={WRAP_CLASS}>{person.position ?? "No position"}</span> },
        ...stages.map((perspective) => ({
          id: perspective,
          heading: STAGE_WORDS[perspective].title,
          renderCell: (person: ReviewCycleParticipantDto) => (
            <ProgressStageCell person={person} perspective={perspective} onReopen={onReopen} />
          ),
        })),
        {
          id: "overall",
          heading: "Overall Status",
          renderCell: (person) => {
            const status = overallStatusOf(person.assignments);
            return <StatusBadge label={EVALUATION_STATUS_LABELS[status]} tone={EVALUATION_STATUS_TONES[status]} />;
          },
        },
      ]}
    />
  );
}
