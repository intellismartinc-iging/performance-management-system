import type { ImprovementPlanHistoryDto, NteEmployeeSummaryDto } from "@pms/shared-types";
import { notFound } from "next/navigation";

import { employeeActions } from "@/features/pip/components/employee-actions";
import { PipNotice } from "@/features/pip/components/pip-notice";
import { PlanDetail, PlanHistory, type PlanWeekView } from "@/features/pip/components/plan-detail";
import { PlanViewDialog } from "@/features/pip/components/plan-view-dialog";
import { activatePlan, cancelPlan, closePlan } from "@/features/pip/services/pip-actions";
import { planVersion } from "@/features/pip/services/plan-version";
import { titleOf } from "@/features/pip/services/plan-title";
import { staffOutcomes } from "@/features/pip/components/staff-outcomes";
import { staffPlanning } from "@/features/pip/components/staff-planning";
import { getPlan, getPlanHistory, getScopedEmployees } from "@/features/pip/services/pip-reader";
import { planningHref } from "@/features/pip/services/planning-links";
import { workspaceDay } from "@/utils/workspace-date";

export interface PlanContentProps {
  params: Promise<{ "plan-id": string }>;
  dialog?: { closeHref: string; people: readonly NteEmployeeSummaryDto[] };
}

/**
 * One plan. The API sends the staff view or the employee view, and each gets its own actions; staff
 * also read the name and the history. The API checks every action again.
 */
export async function PlanContent({ params, dialog }: PlanContentProps) {
  const { "plan-id": planId } = await params;
  const result = await getPlan(planId);
  if (result.kind !== "ok" && dialog) return (
    <PlanViewDialog title="Plan unavailable" closeHref={dialog.closeHref}>
      <PipNotice kind={result.kind} />
    </PlanViewDialog>
  );
  if (result.kind === "not_found") notFound();
  if (result.kind !== "ok") return <PipNotice kind={result.kind} />;

  const view = result.data;
  const today = workspaceDay(new Date());
  if (view.viewer === "employee") {
    const own = employeeActions(view.plan, today);
    const content = <PlanDetail view={view} employeeName={null} history={null} actions={own.actions}
      weekActions={own.weekActions} inDialog={Boolean(dialog)} />;
    return dialog ? <PlanViewDialog planId={planId} title={titleOf(view.plan)} closeHref={dialog.closeHref}>{content}</PlanViewDialog> : content;
  }

  const [employees, events] = await Promise.all([dialog ? { kind: "ok" as const, data: dialog.people } : getScopedEmployees(), getPlanHistory(planId)]);
  const person = employees.kind === "ok" ? employees.data.find((row) => row.employeeId === view.plan.employeeId) : undefined;
  const history: ImprovementPlanHistoryDto[] = events.kind === "ok" ? events.data : [];
  const planning = staffPlanning(view.plan, Boolean(dialog));
  const outcomes = staffOutcomes(view.plan, today, Boolean(dialog));
  const display = (
    <PlanDetail
      view={view}
      inDialog={Boolean(dialog)}
      employeeName={person ? `${person.firstName} ${person.lastName}` : null}
      history={dialog ? null : history}
      today={today}
      actions={
        <>
          {planning.panel}
          {outcomes.panel}
        </>
      }
      weekActions={(week: PlanWeekView) => (
        <>
          {!dialog && planning.weekActions(week)}
          {outcomes.weekActions(week)}
        </>
      )}
    />
  );
  if (!dialog) return display;

  const { plan } = view;
  const isActive = plan.state === "active";
  const isDraft = plan.state === "draft" || plan.state === "awaiting_planning";
  const weekOptions = plan.weeks.filter((week) => isDraft || !plan.weeks.some((next) => next.followUpOfWeekId === week.weekId));
  const hasPlanning = isDraft || (isActive && (planning.canAddWeek || weekOptions.length > 0));
  const subtitle = person ? [person.firstName + " " + person.lastName, person.position].filter(Boolean).join(" · ") : undefined;

  return (
    <PlanViewDialog
      key={planId}
      planId={planId}
      version={planVersion(plan)}
      history={<PlanHistory events={history} asCard />}
      title={titleOf(plan)}
      subtitle={subtitle}
      closeHref={dialog.closeHref}
      planning={hasPlanning ? {
        label: isActive ? "Add Weekly Section" : "Edit Weekly Plan",
        showEmptyPrompt: isDraft && plan.weeks.length === 0,
        href: planningHref(planId, isActive),
      } : undefined}
      actions={isActive || isDraft ? {
        activation: isActive ? "hidden" : plan.state === "draft" ? "ready" : "needs-planning",
        activate: activatePlan.bind(null, planId),
        cancel: cancelPlan.bind(null, planId),
        close: isActive ? closePlan.bind(null, planId) : undefined,
      } : undefined}
    >
      {display}
    </PlanViewDialog>
  );
}
