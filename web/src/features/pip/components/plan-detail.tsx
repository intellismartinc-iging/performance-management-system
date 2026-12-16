import {
  kpiDirectionSchema,
  type ImprovementPlanDto,
  type ImprovementPlanSourceDto,
  type ImprovementPlanWeekDto,
} from "@pms/shared-types";
import Link from "next/link";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DefinitionGrid, type DefinitionItem } from "@/components/molecules/definition-grid";
import { buttonVariants } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  KPI_DIRECTION_LABELS,
  PIP_STATUS_LABELS,
  PIP_STATUS_TONES,
  PIP_WEEK_RESULT_LABELS,
  PIP_WEEK_STATUS_LABELS,
  PIP_WEEK_STATUS_TONES,
  PIP_WEEK_UPDATE_STATUS_LABELS,
} from "@/constants/domain-labels";
import { indicatorName } from "@/features/pip/services/plan-title";
import type { PlanView } from "@/features/pip/services/pip-reader";
import { formatScore } from "@/utils/format-score";
import { formatWorkspaceDate, formatWorkspaceDateTime } from "@/utils/workspace-date";

/** A week as either view reads it; the employee view has no assessor. */
export type PlanWeekView = Week;
type Week = Omit<ImprovementPlanWeekDto, "assessment"> & {
  assessment: Omit<NonNullable<ImprovementPlanWeekDto["assessment"]>, "assessorId"> | null;
};

const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
const day = (value: string) => formatWorkspaceDate(`${value}T00:00:00+08:00`);

function directionOf(direction: string | null): string | null {
  const parsed = kpiDirectionSchema.safeParse(direction);
  return parsed.success ? KPI_DIRECTION_LABELS[parsed.data] : null;
}

/** "1 defect (Lower is better)", or null when the value is missing. */
function measureOf(value: number | null, unit: string | null, direction: string | null): string | null {
  if (value === null) return null;
  const rule = directionOf(direction);
  return `${value}${unit ? ` ${unit}` : ""}${rule ? ` (${rule})` : ""}`;
}

/** Leaves out the rows that have no value, so a closed or a new plan does not list empty facts. */
const present = (items: readonly (DefinitionItem & { isShown?: boolean })[]) =>
  items.filter((item) => item.isShown !== false).map(({ label, value }) => ({ label, value }));

function SourceEvidence({ source }: { source: ImprovementPlanSourceDto }) {
  let coverage: ReactNode = "Not covered yet: plan a week or exclude it.";
  if (source.exclusionReason) coverage = <>Excluded: {source.exclusionReason}</>;
  else if (source.coveredByWeekId) coverage = "Covered by a plan week.";
  return (
    <>
      <p className="text-pms-table">
        Actual {measureOf(source.frozenActual, source.unit, null) ?? "not recorded"} against target{" "}
        {measureOf(source.frozenTarget, source.unit, source.direction) ?? "not recorded"}
      </p>
      <p className="text-pms-label text-muted-foreground">{coverage}</p>
    </>
  );
}

function WeekCard({ week, children, index, awaitingAssessment, source }: { week: Week; children?: ReactNode; index: number; awaitingAssessment: boolean; source: string }) {
  const { update, assessment } = week;
  return (
    <article className={CARD} aria-labelledby={`week-${week.weekId}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid gap-1">
          <p className="text-pms-label text-muted-foreground">Week {index + 1} · {day(week.startDate)} - {day(week.endDate)}</p>
          <h3 id={`week-${week.weekId}`} className="text-pms-body font-semibold text-balance">
            {week.focus ? `Week ${index + 1}: ${week.focus}` : `Week ${index + 1}`}
          </h3>
          <p className="text-pms-label text-muted-foreground">Source: {source}{week.followUpOfWeekId ? " · Follow-up week" : ""}</p>
        </div>
        <StatusBadge label={awaitingAssessment ? "Awaiting Assessment" : PIP_WEEK_STATUS_LABELS[week.status]} tone={awaitingAssessment ? "queued" : PIP_WEEK_STATUS_TONES[week.status]} />
      </header>
      <DefinitionGrid
        items={present([
          { label: "Improvement Goal", value: week.goalDescription },
          { label: "Success Criteria", value: measureOf(week.targetValue, week.unit, week.direction) },
          { label: "Actions and Deliverables", value: week.actions, isShown: week.actions !== null },
          { label: "Manager Support / Resources", value: week.support, isShown: week.support !== null },
          { label: "Reason for Follow-up", value: week.followUpReason, isShown: week.followUpReason !== null },
        ])}
      />
      {update && (
        <section className="grid gap-2" aria-label="Progress update">
          <h4 className="text-pms-label font-semibold">Progress: {PIP_WEEK_UPDATE_STATUS_LABELS[update.status]}</h4>
          <DefinitionGrid
            items={present([
              { label: "Reported Actual", value: measureOf(update.progressActual, week.unit, null) },
              { label: "Remarks", value: update.remarks },
              { label: "Returned Because", value: update.returnedReason, isShown: update.status === "returned" },
            ])}
          />
        </section>
      )}
      {assessment && (
        <section className="grid gap-2" aria-label="Assessment">
          <h4 className="text-pms-label font-semibold">Assessment: {PIP_WEEK_RESULT_LABELS[assessment.outcome]}</h4>
          <DefinitionGrid
            items={present([
              { label: "Verified Actual", value: measureOf(assessment.verifiedActual, week.unit, null) },
              { label: "Remarks", value: assessment.remarks },
              { label: "Missed Update Reason", value: assessment.missedReason, isShown: assessment.missedReason !== null },
            ])}
          />
        </section>
      )}
      {children}
    </article>
  );
}

interface PlanDetailProps {
  view: PlanView;
  today: string;
  employeeName?: string;
  authorName?: string;
  coverage?: ReactNode;
  configureHref?: string;
  weekActions: (week: Week) => ReactNode;
}

function PlanEvidence({ sources, manualNote, summaries }: {
  sources: readonly ImprovementPlanSourceDto[];
  manualNote?: string;
  summaries?: ImprovementPlanDto["evaluationSummaries"];
}) {
  if (sources.length === 0 && !manualNote) return null;

  const evaluations = new Map<string, { title: string; sources: { row: ImprovementPlanSourceDto; label: string }[] }>();
  for (const [index, source] of sources.entries()) {
    const label = source.indicatorName ?? indicatorName(index);
    const key = source.evaluationName ? source.cycleId : source.sourceId;
    const entry = { row: source, label };
    const evaluation = evaluations.get(key);
    if (evaluation) evaluation.sources.push(entry);
    else evaluations.set(key, { title: source.evaluationName ?? label, sources: [entry] });
  }

  return (
    <section className={CARD} aria-labelledby="plan-sources">
      <h2 id="plan-sources" className="text-pms-card-title">Source Evaluation Evidence</h2>
      {manualNote && <p className="text-pms-table text-muted-foreground">{manualNote}</p>}
      {evaluations.size > 0 && (
        <Accordion multiple className="min-w-0 border-y border-border">
          {Array.from(evaluations, ([id, evaluation]) => {
            const summary = summaries?.[id];
            return (
              <AccordionItem key={id} value={id} className="border-border">
                <AccordionTrigger className="min-h-pms-touch items-center gap-3 px-3 text-pms-label font-semibold hover:bg-muted/50 hover:no-underline">
                  {summary ? (
                    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="min-w-0 wrap-break-word">{evaluation.title}</span>
                        <StatusBadge label={`KPI ${formatScore(summary.goalsComponentScore)}`} tone="complete" />
                      </span>
                      <span className="font-normal text-muted-foreground">
                        {summary.indicatorCount} {summary.indicatorCount === 1 ? "indicator" : "indicators"} · {summary.belowTargetCount} below target
                      </span>
                    </span>
                  ) : evaluation.title}
                </AccordionTrigger>
                <AccordionContent className="grid gap-3 px-3 pb-3 [&_p:not(:last-child)]:mb-0">
                  {evaluation.sources.map(({ row, label }) => (
                    <div key={row.sourceId} className="grid gap-1">
                      {row.evaluationName && <h3 className="text-pms-label font-semibold">{label}</h3>}
                      <SourceEvidence source={row} />
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </section>
  );
}

export function PlanDetail({ view, today, employeeName, authorName, coverage, configureHref, weekActions }: PlanDetailProps) {
  const { plan } = view;
  const weeks: readonly Week[] = plan.weeks;
  const assessmentDue = (week: Week) => plan.state === "active" && week.endDate <= today && week.assessment === null;
  const dueIndex = weeks.findIndex(assessmentDue);
  const dueWeek = weeks[dueIndex];
  const notice = plan.state === "awaiting_planning"
    ? "Awaiting Manager/HR planning and activation. Map every failed KPI indicator to a weekly section or record a reasoned exclusion before activating."
    : dueWeek ? `Plan is active. Week ${dueIndex + 1} ended on ${day(dueWeek.endDate)} and is ready for Manager/HR assessment.` : null;
  const referrals = plan.sources.length;
  const manualNote = plan.origin === "manual" && referrals === 0
    ? `Manual enrollment${authorName ? ` by ${authorName}` : ""} on ${formatWorkspaceDate(plan.createdAt)}. Weekly goals below were declared directly by Manager/HR and do not alter prior evaluation ratings.`
    : undefined;

  function weekSource(week: Week) {
    const sourceIndex = plan.sources.findIndex(({ sourceId }) => sourceId === week.sourceId);
    const source = plan.sources[sourceIndex];
    if (source) return source.evaluationName ?? source.indicatorName ?? indicatorName(sourceIndex);
    return plan.origin === "manual" && !week.sourceId ? "Manual enrollment" : "Not recorded";
  }

  return (
    <div className="grid min-w-0 gap-4">
      <section className={CARD} aria-labelledby="plan-overview">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="plan-overview" className="text-pms-card-title">Plan Overview</h2>
          {plan.state === "awaiting_planning" && <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} />}
        </header>
        <DefinitionGrid items={present([
          { label: "Employee", value: employeeName ?? "Employee", isShown: view.viewer === "staff" },
          { label: "Enrollment", value: plan.origin === "manual" ? "Manual" : `Automatic (${referrals} ${referrals === 1 ? "Referral" : "Referrals"})` },
          { label: "Weekly Sections", value: `(${weeks.filter((week) => week.assessment).length} / ${weeks.length} assessed)` },
          { label: "Acknowledgement", value: plan.acknowledgedAt ? `Acknowledged on ${formatWorkspaceDate(plan.acknowledgedAt)}` : "Not yet acknowledged" },
          { label: "Enrollment Reason", value: plan.enrollmentReason, isShown: plan.enrollmentReason !== null },
          { label: "Enrolled On", value: formatWorkspaceDate(plan.createdAt) },
          { label: "Closed On", value: formatWorkspaceDateTime(plan.closedAt), isShown: plan.closedAt !== null },
          { label: "Completion Note", value: plan.completionNote, isShown: plan.completionNote !== null },
          { label: "Reason for Cancelling", value: plan.cancelReason, isShown: plan.cancelReason !== null },
        ])} />
        {notice && (
          <div className="grid gap-1 border-t border-border pt-3">
            <h3 className="text-pms-label font-semibold">Notice Body</h3>
            <p className="text-pms-table text-muted-foreground">{notice}</p>
          </div>
        )}
      </section>

      {coverage}
      <PlanEvidence sources={plan.sources} manualNote={manualNote}
        summaries={view.viewer === "staff" && view.plan.origin === "automatic" ? view.plan.evaluationSummaries : undefined} />
      {weeks.length > 0 ? (
        <section className="grid min-w-0 gap-4" aria-label="Weekly Plan">
          <h2 className="sr-only">Weekly Plan</h2>
          {weeks.map((week, index) => (
            <WeekCard key={week.weekId} week={week} index={index} source={weekSource(week)} awaitingAssessment={assessmentDue(week)}>
              {weekActions(week)}
            </WeekCard>
          ))}
        </section>
      ) : (
        <section className={`${CARD} justify-items-center text-center`}>
          <h2 className="text-pms-card-title">No weekly sections configured yet</h2>
          {configureHref && (
            <>
              <p className="text-pms-label text-muted-foreground">Add weekly improvement goals, success criteria, and deliverables to structure this performance improvement plan.</p>
              <Link href={configureHref} prefetch={false} className={buttonVariants({ className: "min-h-pms-touch" })}>Configure Weekly Plan</Link>
            </>
          )}
        </section>
      )}
    </div>
  );
}
