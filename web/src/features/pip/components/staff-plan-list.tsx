"use client";

import { PIP_STATUSES, type ImprovementPlanListItemDto } from "@pms/shared-types";
import Link from "next/link";

import { CountUp } from "@/components/atoms/count-up";
import { StatusBadge } from "@/components/atoms/status-badge";
import { FILTER_ALL, FilterBar } from "@/components/molecules/filter-bar";
import { ListingPagination } from "@/components/molecules/listing-pagination";
import { MetricCard } from "@/components/molecules/metric-card";
import { TableCard } from "@/components/molecules/table-card";
import { DataTable } from "@/components/organisms/data-table";
import { useListMemory } from "@/components/organisms/list-memory";
import { CARD_HOVER_CLASS } from "@/constants/card-motion";
import { PAGE_SIZE_OPTIONS } from "@/constants/page-size";
import { PIP_ORIGIN_LABELS, PIP_STATUS_LABELS, PIP_STATUS_TONES } from "@/constants/domain-labels";
import { TABLE_NAME_LINK_CLASS } from "@/constants/table-name-link";
import { planHref } from "@/features/pip/services/planning-links";
import { titleOf } from "@/features/pip/services/plan-title";
import { formatWorkspaceDate } from "@/utils/workspace-date";

const INITIAL = { query: "", status: FILTER_ALL, page: 1, pageSize: 10 };
const STATUS_OPTIONS = PIP_STATUSES.map((value) => ({ value, label: PIP_STATUS_LABELS[value] }));
const CLOSED = new Set(["completed", "not_met", "cancelled"]);
/** The four counts over the list. The loading state draws the same grid. */
export const STAFF_METRICS_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";

interface StaffPlanListProps {
  plans: readonly ImprovementPlanListItemDto[];
  names: ReadonlyMap<string, string>;
}

export function StaffPlanList({ plans, names }: StaffPlanListProps) {
  const [state, change] = useListMemory("pip:staff-register", INITIAL);
  const nameOf = (plan: ImprovementPlanListItemDto) => names.get(plan.employeeId) ?? "Employee";
  const enrollmentOf = (plan: ImprovementPlanListItemDto) =>
    plan.origin === "automatic"
      ? `Automatic (${plan.referralCount} ${plan.referralCount === 1 ? "Referral" : "Referrals"})`
      : PIP_ORIGIN_LABELS[plan.origin];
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
    { id: "plan", heading: "Plan", renderCell: titleOf },
    { id: "enrollment", heading: "Enrollment", renderCell: enrollmentOf },
    { id: "progress", heading: "Weekly Progress",
      renderCell: (plan: ImprovementPlanListItemDto) => `${plan.assessedWeeks} / ${plan.totalWeeks} Assessed` },
    { id: "period", heading: "Period",
      renderCell: (plan: ImprovementPlanListItemDto) => plan.periodStart && plan.periodEnd
        ? `${formatWorkspaceDate(plan.periodStart)} to ${formatWorkspaceDate(plan.periodEnd)}`
        : "Not Scheduled" },
    { id: "status", heading: "Status",
      renderCell: (plan: ImprovementPlanListItemDto) => <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} /> },
  ] as const;

  const counts = [
    { label: "Awaiting Planning", value: plans.filter((plan) => plan.state === "awaiting_planning").length },
    { label: "Active Plans", value: plans.filter((plan) => plan.state === "active").length },
    { label: "Awaiting Assessment", value: plans.filter((plan) => plan.hasWeekAwaitingAssessment).length },
    { label: "Closed Plans", value: plans.filter((plan) => CLOSED.has(plan.state)).length },
  ];
  const query = state.query.trim().toLowerCase();
  const matching = plans.filter((plan) =>
    (state.status === FILTER_ALL || plan.state === state.status)
    && (nameOf(plan).toLowerCase().includes(query) || titleOf(plan).toLowerCase().includes(query)),
  );
  const page = Math.min(state.page, Math.max(1, Math.ceil(matching.length / state.pageSize)));
  const start = (page - 1) * state.pageSize;

  return (
    <div className="grid min-w-0 gap-pms-section">
      <div className={STAFF_METRICS_CLASS}>
        {counts.map(({ label, value }) => (
          <MetricCard key={label} label={label} value={<CountUp value={value} />} className={CARD_HOVER_CLASS} />
        ))}
      </div>
      <FilterBar
        searchLabel="Search plans"
        searchValue={state.query}
        onSearchChange={(query) => change({ query, page: 1 })}
        filters={[{
          id: "pip-status",
          label: "Plan status",
          allLabel: "All Plans",
          value: state.status,
          options: STATUS_OPTIONS,
          onChange: (status) => change({ status, page: 1 }),
        }]}
      />
      <TableCard footer={matching.length > 0 && (
        <ListingPagination
          page={page} pageSize={state.pageSize} pageSizes={PAGE_SIZE_OPTIONS} totalRows={matching.length}
          onPageChange={(page) => change({ page })}
          onPageSizeChange={(pageSize) => change({ pageSize, page: 1 })}
        />
      )}>
        <DataTable
          caption="Performance improvement plans"
          columns={columns}
          rows={matching.slice(start, start + state.pageSize)}
          getRowId={(plan) => plan.planId}
          emptyMessage={plans.length ? "No plans match these filters." : "No improvement plans yet."}
        />
      </TableCard>
    </div>
  );
}
