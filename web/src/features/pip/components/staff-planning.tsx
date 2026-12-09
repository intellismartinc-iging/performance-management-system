import type { ImprovementPlanDto, PipStatus } from "@pms/shared-types";
import Link from "next/link";
import type { ReactNode } from "react";

import type { PlanWeekView as Week } from "@/features/pip/components/plan-detail";
import { buttonVariants } from "@/components/ui/button";
import { PlanningPanel } from "@/features/pip/components/planning-panel";
import {
  activatePlan,
  excludeSource,
  restoreSource,
  reviewReferral,
} from "@/features/pip/services/pip-actions";
import { planningHref } from "@/features/pip/services/planning-links";
import { planVersion } from "@/features/pip/services/plan-version";

const PLANNING: readonly PipStatus[] = ["awaiting_planning", "draft"];
const COVERAGE: readonly PipStatus[] = [...PLANNING, "active"];

/**
 * What staff plan on a plan, by its state (PRD 12.3). Before the start: new weeks, edits, exclusions,
 * and the start. While active: a week for an indicator that joined later, and follow-up weeks.
 */
export function staffPlanning(plan: ImprovementPlanDto, inDialog = false): { panel: ReactNode; canAddWeek: boolean; weekActions: (week: Week) => ReactNode } {
  const isPlanning = PLANNING.includes(plan.state);
  const isActive = plan.state === "active";
  const canAddWeek = isActive && plan.sources.some((source) => !source.coveredByWeekId && !source.exclusionReason);
  const linkClass = buttonVariants({ variant: "outline", className: "min-h-pms-touch w-fit" });

  // The panel offers the start before it, and work on indicators while active: with neither, it stays out.
  const hasPanel = COVERAGE.includes(plan.state) && (isPlanning || plan.sources.length > 0);

  const panel = COVERAGE.includes(plan.state) && (
    <>
      {hasPanel && (!inDialog || plan.sources.length > 0) && (
        <PlanningPanel
          key={planVersion(plan)}
          state={plan.state}
          inDialog={inDialog}
          sources={plan.sources}
          onActivate={activatePlan.bind(null, plan.planId)}
          onExclude={excludeSource}
          onRestore={restoreSource}
          onReview={reviewReferral}
        />
      )}
      {!inDialog && (isPlanning || canAddWeek) && (
        <Link href={planningHref(plan.planId, isActive)} prefetch={false} className={linkClass}>
          {isActive ? "Add Weekly Section" : "Edit Weekly Plan"}
        </Link>
      )}
    </>
  );

  function weekActions(week: Week): ReactNode {
    const isLatest = !plan.weeks.some((other) => other.followUpOfWeekId === week.weekId);
    if (plan.state !== "active" || !isLatest) return null;
    return (
      <Link href={planningHref(plan.planId, true, week.weekId)} prefetch={false} className={linkClass}>
        Add a Follow-up Week
      </Link>
    );
  }

  return { panel: panel || null, canAddWeek, weekActions };
}
