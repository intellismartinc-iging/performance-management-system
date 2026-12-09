import {
  kpiDirectionSchema,
  type ImprovementPlanHistoryDto,
  type ImprovementPlanSourceDto,
  type ImprovementPlanWeekDto,
} from "@pms/shared-types";
import type { ReactNode } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DefinitionGrid, type DefinitionItem } from "@/components/molecules/definition-grid";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  KPI_DIRECTION_LABELS,
  PIP_HISTORY_LABELS,
  PIP_ORIGIN_LABELS,
  PIP_STATUS_LABELS,
  PIP_STATUS_TONES,
  PIP_WEEK_RESULT_LABELS,
  PIP_WEEK_STATUS_LABELS,
  PIP_WEEK_STATUS_TONES,
  PIP_WEEK_UPDATE_STATUS_LABELS,
} from "@/constants/domain-labels";
import { indicatorName, titleOf } from "@/features/pip/services/plan-title";
import type { PlanView } from "@/features/pip/services/pip-reader";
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

function WeekCard({ week, children, index, awaitingAssessment }: { week: Week; children?: ReactNode; index?: number; awaitingAssessment?: boolean }) {
  const { update, assessment } = week;
  return (
    <article className={CARD} aria-labelledby={`week-${week.weekId}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid gap-1">
          {index !== undefined && <p className="text-pms-label text-muted-foreground">Week {index + 1}</p>}
          <h4 id={`week-${week.weekId}`} className="text-pms-body font-semibold text-balance">
            {week.focus ?? "Plan week"}
          </h4>
          <p className="text-pms-label text-muted-foreground">
            {day(week.startDate)} to {day(week.endDate)}
            {week.followUpOfWeekId ? " · Follow-up week" : ""}
          </p>
        </div>
        <StatusBadge label={awaitingAssessment ? "Awaiting Assessment" : PIP_WEEK_STATUS_LABELS[week.status]} tone={awaitingAssessment ? "queued" : PIP_WEEK_STATUS_TONES[week.status]} />
      </header>
      <DefinitionGrid
        items={present([
          { label: index === undefined ? "Goal" : "Improvement Goal", value: week.goalDescription },
          { label: index === undefined ? "Target" : "Success Criteria", value: measureOf(week.targetValue, week.unit, week.direction) },
          { label: "Actions and Deliverables", value: week.actions, isShown: week.actions !== null },
          { label: index === undefined ? "Support" : "Manager Support / Resources", value: week.support, isShown: week.support !== null },
          { label: "Reason for Follow-up", value: week.followUpReason, isShown: week.followUpReason !== null },
        ])}
      />
      {update && (
        <section className="grid gap-2" aria-label="Progress update">
          <h5 className="text-pms-label font-semibold">Progress: {PIP_WEEK_UPDATE_STATUS_LABELS[update.status]}</h5>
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
          <h5 className="text-pms-label font-semibold">Assessment: {PIP_WEEK_RESULT_LABELS[assessment.outcome]}</h5>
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

export function PlanHistory({ events, asCard = false }: { events: readonly ImprovementPlanHistoryDto[]; asCard?: boolean }) {
  return (
    <section className={asCard ? CARD : "grid gap-4"} aria-labelledby="plan-history">
      <h3 id="plan-history" className="text-pms-section-title">
        {asCard ? "Plan History" : "History"}
      </h3>
      {events.length === 0 ? (
        <p className="text-pms-body text-muted-foreground">No history yet.</p>
      ) : (
        <ol className="grid gap-2">
          {events.map((event) => (
            <li key={event.eventId} className="grid gap-1 border-b border-border pb-2 last:border-b-0">
              <p className="text-pms-table font-medium">{PIP_HISTORY_LABELS[event.action] ?? event.action}</p>
              <p className="text-pms-label text-muted-foreground">{formatWorkspaceDateTime(event.occurredAt)}</p>
              {event.reason && <p className="max-w-pms-copy text-pms-table">{event.reason}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export interface PlanDetailProps {
  view: PlanView;
  inDialog?: boolean;
  today?: string;
  /** Staff only: the name from the scoped masterlist, when it has one. */
  employeeName: string | null;
  /** Staff only. The employee view has no history. */
  history: readonly ImprovementPlanHistoryDto[] | null;
  /** Actions under each week, by week id (slices B and C). */
  weekActions?: (week: Week) => ReactNode;
  /** Actions of the plan itself, above its facts. */
  actions?: ReactNode;
}

/** One plan: its facts, failed indicators, weeks in date order, and, for staff, its history (PRD 12.9). */
export function PlanDetail({ view, employeeName, history, weekActions, actions, inDialog = false, today }: PlanDetailProps) {
  const { plan } = view;
  const weeks: readonly Week[] = plan.weeks;
  return (
    <div className={`grid min-w-0 ${inDialog ? "gap-4" : "gap-pms-section"}`}>
      {!inDialog && <header className="grid gap-2">
        <h2 id="plan-title" className="text-pms-section-title text-balance">
          {titleOf(plan)}
        </h2>
        <div>
          <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} />
        </div>
      </header>}

      <section className={CARD} aria-label={inDialog ? "Plan Overview" : "Plan facts"}>
        {inDialog && (
          <header className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-pms-card-title">Plan Overview</h3>
            <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} />
          </header>
        )}
        <DefinitionGrid
          items={present([
            { label: "Employee", value: employeeName ?? "Employee", isShown: view.viewer === "staff" },
            { label: inDialog ? "Enrollment" : "Origin", value: PIP_ORIGIN_LABELS[plan.origin] },
            { label: "Weekly Sections", value: `${weeks.filter((week) => week.assessment).length} / ${weeks.length} assessed`, isShown: inDialog },
            { label: "Enrolled On", value: formatWorkspaceDate(plan.createdAt) },
            { label: "Acknowledged On", value: plan.acknowledgedAt ? formatWorkspaceDateTime(plan.acknowledgedAt) : "Not yet" },
            { label: "Closed On", value: formatWorkspaceDateTime(plan.closedAt), isShown: plan.closedAt !== null },
            { label: "Reason for Enrollment", value: plan.enrollmentReason, isShown: plan.enrollmentReason !== null },
            { label: "Completion Note", value: plan.completionNote, isShown: plan.completionNote !== null },
            { label: "Reason for Cancelling", value: plan.cancelReason, isShown: plan.cancelReason !== null },
          ])}
        />
        {inDialog && plan.state === "awaiting_planning" && (
          <div className="grid gap-1 border-t border-border pt-3">
            <h4 className="text-pms-label font-semibold">Notice Body</h4>
            <p className="text-pms-label text-muted-foreground">Awaiting planning. Cover every failed indicator with a weekly section or a reasoned exclusion before activating.</p>
          </div>
        )}
      </section>

      {actions}

      {(inDialog || plan.sources.length > 0) && (
        <section className={inDialog ? CARD : "grid gap-2"} aria-labelledby="plan-sources">
          <h3 id="plan-sources" className="text-pms-section-title">
            {inDialog ? "Source Evaluation Evidence" : "Failed Indicators"}
          </h3>
          {plan.sources.length === 0 ? (
            <p className="text-pms-label text-muted-foreground">No frozen KPI evidence is recorded on this plan.</p>
          ) : inDialog ? (
            <Accordion multiple className="min-w-0 border-y border-border">
              {plan.sources.map((source, index) => (
                <AccordionItem key={source.sourceId} value={source.sourceId} className="border-border">
                  <AccordionTrigger className="min-h-pms-touch items-center gap-3 px-3 text-pms-label font-semibold hover:bg-muted/50 hover:no-underline">
                    {source.indicatorName ?? indicatorName(index)}
                  </AccordionTrigger>
                  <AccordionContent className="grid gap-1 px-3 pb-3 [&_p:not(:last-child)]:mb-0">
                    <SourceEvidence source={source} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <ul className={CARD}>
              {plan.sources.map((source) => (
                <li key={source.sourceId} className="grid gap-1 border-b border-border py-3 last:border-b-0">
                  <SourceEvidence source={source} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {(!inDialog || weeks.length > 0) && <section className="grid gap-4" aria-labelledby="plan-weeks">
        <h3 id="plan-weeks" className="text-pms-section-title">
          Weekly Plan
        </h3>
        {weeks.length === 0 ? (
          <p className="text-pms-body text-muted-foreground">No weeks planned yet.</p>
        ) : (
          weeks.map((week, index) => (
            <WeekCard key={week.weekId} week={week} index={inDialog ? index : undefined}
              awaitingAssessment={inDialog && plan.state === "active" && today !== undefined && today >= week.endDate && week.assessment === null}>
              {weekActions?.(week)}
            </WeekCard>
          ))
        )}
      </section>}

      {history && <PlanHistory events={history} />}
    </div>
  );
}
