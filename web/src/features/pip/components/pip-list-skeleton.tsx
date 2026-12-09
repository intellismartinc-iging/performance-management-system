"use client";

import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { MetricCardSkeleton } from "@/components/molecules/metric-card";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { STAFF_METRICS_CLASS } from "@/features/pip/components/staff-plan-list";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

/** The headings of `StaffPlanList` and of `PlanList`. A test keeps them equal to the real ones. */
const STAFF_HEADINGS = ["Employee Name", "Plan", "Enrollment", "Weekly Progress", "Period", "Status"] as const;
const PLAN_HEADINGS = ["Plan", "Origin", "Status", "Enrolled On"] as const;
const TAB_LABELS = ["Open", "Closed"] as const;

/** `StaffPlanList` starts at ten rows and keeps the choice in memory, not in the cookie. */
const STAFF_ROWS = 10;
const PLAN_ROWS = 5;

/**
 * The loading state of the PIP list. Staff (HR and managers) read four counts, a search with one
 * filter, the register, and a pager; an employee reads their own plans under Open and Closed tabs.
 * Each row holds a status pill, so its cells are as tall as a real row (measured at 1440 px, as in All Reviews).
 */
export function PipListSkeleton() {
  const role = useWorkspaceRole();

  if (role === "employee") {
    return (
      <SkeletonRegion label="Loading the plans" className="grid min-w-0 gap-4">
        <h2 aria-hidden="true" className="text-pms-section-title">
          My Plans
        </h2>
        <div aria-hidden="true" className="grid min-w-0 gap-4">
          <div className="flex min-w-0 border-b border-border">
            {TAB_LABELS.map((label) => (
              <div key={label} data-slot="skeleton-tab" className="flex min-h-pms-touch items-center gap-1.5 px-3">
                <span className="text-pms-label">{label}</span>
                <Skeleton className="h-[1lh] w-6 text-pms-label" />
              </div>
            ))}
          </div>
          <div className="max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5">
            <DataTableSkeleton headings={PLAN_HEADINGS} rows={PLAN_ROWS} />
          </div>
        </div>
      </SkeletonRegion>
    );
  }

  return (
    <SkeletonRegion label="Loading the plans" className="grid min-w-0 gap-pms-section">
      <div aria-hidden="true" data-slot="skeleton-metrics" className={STAFF_METRICS_CLASS}>
        {Array.from({ length: 4 }, (_, index) => (
          <MetricCardSkeleton key={index} />
        ))}
      </div>
      <ListingToolbarSkeleton labels={["All Plans"]} />
      <TableCard footer={<ListingPaginationSkeleton />}>
        <div className="max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5">
          <DataTableSkeleton headings={STAFF_HEADINGS} rows={STAFF_ROWS} />
        </div>
      </TableCard>
    </SkeletonRegion>
  );
}
