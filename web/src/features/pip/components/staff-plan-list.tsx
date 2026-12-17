"use client";

import { PIP_STATUSES, type ImprovementPlanListItemDto } from "@pms/shared-types";
import Link from "next/link";

import { StatusBadge } from "@/components/atoms/status-badge";
import { FilteredTable } from "@/components/organisms/filtered-table";
import { PIP_ORIGIN_LABELS, PIP_STATUS_LABELS, PIP_STATUS_TONES } from "@/constants/domain-labels";
import { TABLE_NAME_LINK_CLASS } from "@/constants/table-name-link";
import { planHref } from "@/features/pip/services/planning-links";
import { titleOf } from "@/features/pip/services/plan-title";
import { formatPeriod } from "@/utils/workspace-date";

const STATUS_OPTIONS = PIP_STATUSES.map((value) => ({ value, label: PIP_STATUS_LABELS[value] }));

interface StaffPlanListProps {
  plans: readonly ImprovementPlanListItemDto[];
  names: ReadonlyMap<string, string>;
}

const enrollmentOf = (plan: ImprovementPlanListItemDto) =>
  plan.origin === "automatic"
    ? `Automatic (${plan.referralCount} ${plan.referralCount === 1 ? "Referral" : "Referrals"})`
    : PIP_ORIGIN_LABELS[plan.origin];

const periodOf = (plan: ImprovementPlanListItemDto) =>
  plan.periodStart && plan.periodEnd ? formatPeriod(plan.periodStart, plan.periodEnd) : "Not Scheduled";

/** A long value wraps in its column, so the six columns fit beside the sidebar. */
const wrapping = (words: string) => <span className="block min-w-24 whitespace-normal">{words}</span>;

export function StaffPlanList({ plans, names }: StaffPlanListProps) {
  const nameOf = (plan: ImprovementPlanListItemDto) => names.get(plan.employeeId) ?? "Employee";
  const columns = [
    { id: "employee", heading: "Employee Name", renderCell: (plan: ImprovementPlanListItemDto) => (
      <Link
        href={planHref(plan.planId)}
        prefetch={false}
        className={TABLE_NAME_LINK_CLASS}
      >
        {nameOf(plan)}
      </Link>
    ) },
    { id: "plan", heading: "Plan", renderCell: (plan: ImprovementPlanListItemDto) => wrapping(titleOf(plan)) },
    { id: "enrollment", heading: "Enrollment", renderCell: (plan: ImprovementPlanListItemDto) => wrapping(enrollmentOf(plan)) },
    { id: "progress", heading: "Weekly Progress",
      renderCell: (plan: ImprovementPlanListItemDto) => `${plan.assessedWeeks} / ${plan.totalWeeks} Assessed` },
    { id: "period", heading: "Period", renderCell: (plan: ImprovementPlanListItemDto) => wrapping(periodOf(plan)) },
    { id: "status", heading: "Status",
      renderCell: (plan: ImprovementPlanListItemDto) => <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} /> },
  ] as const;

  return (
    <FilteredTable
      caption="Performance improvement plans"
      density="compact"
      rows={plans}
      columns={columns}
      getRowId={(plan) => plan.planId}
      searchText={(plan) => `${nameOf(plan)} ${titleOf(plan)}`}
      filters={[{
        id: "pip-status",
        label: "Plan status",
        allLabel: "All Plans",
        options: STATUS_OPTIONS,
        matches: (plan, value) => plan.state === value,
      }]}
      sortValues={{
        employee: nameOf,
        plan: titleOf,
        enrollment: enrollmentOf,
        // The assessed share. A plan with no week has none, and stays last.
        progress: (plan) => (plan.totalWeeks > 0 ? plan.assessedWeeks / plan.totalWeeks : null),
        period: (plan) => (plan.periodEnd ? plan.periodStart : null),
        status: (plan) => PIP_STATUSES.indexOf(plan.state),
      }}
      emptyMessage="No improvement plans yet."
      noMatchMessage="No plans match these filters."
    />
  );
}
