"use client";

import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { PAGE_SIZE_OPTIONS } from "@/constants/page-size";
import { EMPLOYEE_TABLE_LAYOUT } from "@/features/employees/components/employee-table";
import { useStoredPageSize } from "@/hooks/use-stored-page-size";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

/** The headings of `EmployeeTable`. A test keeps them equal to the real ones. */
const HEADINGS = ["Employee name", "Branch", "Department", "Position", "Assigned manager", "Employment status", "Status"] as const;
/** Only HR has the department and position filters, as in `EmployeeListing`. */
const HR_FILTERS = ["All Departments", "All Positions", "All Employment Statuses", "All Statuses"] as const;
const OTHER_FILTERS = HR_FILTERS.slice(2);

/** The loading state of the Employees list: the search, the filters of the role, the table, and the pager. */
export function EmployeeListSkeleton() {
  const role = useWorkspaceRole();
  const rows = useStoredPageSize(PAGE_SIZE_OPTIONS, PAGE_SIZE_OPTIONS[0]);

  return (
    <SkeletonRegion label="Loading the employees" className="grid min-w-0 gap-5">
      <ListingToolbarSkeleton labels={role === "hr" ? HR_FILTERS : OTHER_FILTERS} />
      <TableCard footer={<ListingPaginationSkeleton />}>
        <div className={EMPLOYEE_TABLE_LAYOUT}>
          <DataTableSkeleton headings={HEADINGS} rows={rows} personColumn />
        </div>
      </TableCard>
    </SkeletonRegion>
  );
}
