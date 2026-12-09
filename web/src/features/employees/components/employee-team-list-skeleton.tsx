"use client";

import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { PAGE_SIZE_OPTIONS } from "@/constants/page-size";
import { TEAM_TABLE_LAYOUT } from "@/features/employees/components/employee-team-table";
import { useStoredPageSize } from "@/hooks/use-stored-page-size";

/** The headings of `EmployeeTeamTable`. A test keeps them equal to the real ones. */
const HEADINGS = ["Employee name", "Department", "Position", "Assignment status"] as const;
const FILTERS = ["All Departments", "All Positions", "All Assignment Statuses"] as const;

/** The loading state of My Team: the search, the three filters, the table, and the pager. */
export function EmployeeTeamListSkeleton() {
  const rows = useStoredPageSize(PAGE_SIZE_OPTIONS, PAGE_SIZE_OPTIONS[0]);

  return (
    <SkeletonRegion label="Loading the team" className="grid min-w-0 gap-5">
      <ListingToolbarSkeleton labels={FILTERS} />
      <TableCard footer={<ListingPaginationSkeleton />}>
        <div className={TEAM_TABLE_LAYOUT}>
          <DataTableSkeleton headings={HEADINGS} rows={rows} personColumn />
        </div>
      </TableCard>
    </SkeletonRegion>
  );
}
