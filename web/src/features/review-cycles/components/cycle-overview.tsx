import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";
import { CalendarCheckIcon, CircleCheckIcon, HourglassIcon, UsersIcon } from "lucide-react";

import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { MetricCard } from "@/components/molecules/metric-card";
import { describeComponents } from "@/features/review-cycles/services/cycle-components";
import { submissionOf } from "@/features/review-cycles/services/cycle-summary";
import { formatWorkspaceDate } from "@/utils/workspace-date";

interface CycleOverviewProps {
  cycle: ReviewCycleDetailDto;
  participants: readonly ReviewCycleParticipantDto[];
}

/** The latest deadline of the stages: when the last assessment is due. */
function lastDeadline({ stages }: ReviewCycleDetailDto): string | null {
  const deadlines = stages.flatMap((stage) => stage.deadline ?? []);
  return deadlines.toSorted().at(-1) ?? null;
}

/** The counts of a cycle, its dates, what it measures, and what happens with its results. */
export function CycleOverview({ cycle, participants }: CycleOverviewProps) {
  const { releasedAt, anonymityThreshold, cancelledReason } = cycle;
  const submission = submissionOf(participants);
  const counts = [
    { label: "Total Reviewees", value: participants.length, icon: { icon: UsersIcon, tone: "complete" } },
    { label: "Total Assessments", value: submission?.total ?? 0, icon: { icon: CircleCheckIcon, tone: "assigned" } },
    // Violet, as the status Submitted is in the app: a red tile would read as an alert.
    { label: "Submitted Assessments", value: submission?.submitted ?? 0, icon: { icon: CalendarCheckIcon, tone: "queued" } },
    { label: "Pending Assessments", value: submission?.pending ?? 0, icon: { icon: HourglassIcon, tone: "neutral" } },
  ] as const;

  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
        {counts.map(({ label, value, icon }) => (
          <MetricCard key={label} label={label} value={value} icon={icon} />
        ))}
      </div>
      <section aria-label="Cycle Information" className="grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4 md:p-5">
        <div className="min-w-0">
          <h3 className="text-pms-card-title">Cycle Information</h3>
          <p className="text-pms-body text-muted-foreground">Key dates, release status, and anonymity configuration</p>
        </div>
        <hr className="border-border" />
        <DefinitionGrid
          items={[
            { label: "Evaluation Start Date", value: formatWorkspaceDate(cycle.evaluationStart) },
            { label: "Evaluation End Date", value: formatWorkspaceDate(cycle.evaluationEnd) },
            { label: "Assessment Start Date", value: formatWorkspaceDate(cycle.assessmentStart) },
            { label: "Final Submission Deadline", value: formatWorkspaceDate(lastDeadline(cycle)) },
            { label: "Components", value: describeComponents(cycle.goalsWeight, cycle.behavioralWeight).join(", ") },
            { label: "Accomplishment Deadline", value: formatWorkspaceDate(cycle.accomplishmentDeadline) },
            { label: "Verification Deadline", value: formatWorkspaceDate(cycle.verificationDeadline) },
            { label: "Results", value: releasedAt ? `Released ${formatWorkspaceDate(releasedAt)}` : "Not released" },
            {
              label: "Anonymous Minimum",
              value: anonymityThreshold === null ? "Not set" : `${anonymityThreshold} responses per group`,
            },
            ...(cycle.state === "cancelled" ? [{ label: "Cancellation Reason", value: cancelledReason ?? "Not set" }] : []),
          ]}
        />
        <DefinitionGrid columns={1} items={[{ label: "Description", value: cycle.description || "Not set" }]} />
      </section>
    </div>
  );
}
