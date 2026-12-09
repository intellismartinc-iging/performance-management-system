import { notFound } from "next/navigation";

import { AddWeekPageForm } from "@/features/pip/components/add-week-page-form";
import { PipFormPage } from "@/features/pip/components/pip-form-page";
import { PipNotice } from "@/features/pip/components/pip-notice";
import { PlanPlanningForm } from "@/features/pip/components/plan-planning-form";
import { PlanningPanel } from "@/features/pip/components/planning-panel";
import { activatePlan, excludeSource, restoreSource, reviewReferral } from "@/features/pip/services/pip-actions";
import { getPlan, getScopedEmployees } from "@/features/pip/services/pip-reader";
import { planRegisterHref } from "@/features/pip/services/planning-links";

interface PlanningPageContentProps {
  planId: string;
  mode: "planning" | "add-week";
  followUpId?: string;
}

export async function PlanningPageContent({ planId, mode, followUpId }: PlanningPageContentProps) {
  const result = await getPlan(planId);
  const backHref = planRegisterHref(planId);
  if (result.kind === "not_found") notFound();
  if (result.kind !== "ok") return (
    <PipFormPage title={mode === "planning" ? "PIP Planning" : "Add Weekly Section"} backHref="/pip" backLabel="Back to PIP">
      <PipNotice kind={result.kind} />
    </PipFormPage>
  );
  if (result.data.viewer !== "staff") notFound();
  const { plan } = result.data;
  const people = await getScopedEmployees();
  const person = people.kind === "ok" ? people.data.find(({ employeeId }) => employeeId === plan.employeeId) : undefined;
  const employee = person ? `${person.firstName} ${person.lastName}` : "Employee";
  if (mode === "add-week") {
    if (plan.state !== "active") notFound();
    const selectedFollowUp = plan.weeks.some((week) => week.weekId === followUpId && !plan.weeks.some((next) => next.followUpOfWeekId === followUpId))
      ? followUpId : undefined;
    return <AddWeekPageForm plan={{ planId, weeks: plan.weeks, sources: plan.sources }} employee={employee} backHref={backHref} selectedFollowUp={selectedFollowUp} />;
  }
  if (plan.state !== "draft" && plan.state !== "awaiting_planning") notFound();
  return (
    <PlanPlanningForm plan={{ planId, state: plan.state, title: plan.title, enrollmentReason: plan.enrollmentReason,
      weeks: plan.weeks, sources: plan.sources, linkedEvaluationName: plan.linkedEvaluationName, linkedEvaluationSnapshotId: plan.linkedEvaluationSnapshotId }} employee={employee} backHref={backHref}
      coverage={<PlanningPanel state={plan.state} sources={plan.sources} inPlanning
        onActivate={activatePlan.bind(null, planId)} onExclude={excludeSource} onRestore={restoreSource} onReview={reviewReferral} />} />
  );
}
