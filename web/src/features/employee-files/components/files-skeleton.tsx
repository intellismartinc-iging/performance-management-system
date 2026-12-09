"use client";

import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { MASTERLIST_LAYOUT } from "@/features/employee-files/components/files-masterlist";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

/** The headings of `FilesMasterlist` and of `NoticeTable`. A test keeps them equal to the real ones. */
const MASTERLIST_HEADINGS = [
  "Employee Name",
  "Department",
  "Position",
  "Assigned Manager",
  "Journal Entries",
  "Active NTEs",
  "Past NTEs",
  "Last Updated",
] as const;
const NOTICE_HEADINGS = ["Subject", "Category", "Status", "Explanation Deadline"] as const;

/** `FilteredTable` starts at ten rows and keeps the choice in memory, not in the cookie. */
const MASTERLIST_ROWS = 10;
const NOTICE_ROWS = 5;

/**
 * The loading state of 202 Files. An employee reads their own notices; HR and managers read the
 * masterlist, whose Last Updated heading holds a sort button (a taller header row, measured at 1440 px).
 */
export function FilesSkeleton() {
  const role = useWorkspaceRole();

  if (role === "employee") {
    return (
      <SkeletonRegion label="Loading 202 Files" className="grid min-w-0 gap-4">
        <h2 aria-hidden="true" className="text-pms-section-title">
          My Notices
        </h2>
        {/* Each notice row holds a status pill: the same cell height as the PIP register (measured at 1440 px). */}
        <div className="max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5">
          <DataTableSkeleton headings={NOTICE_HEADINGS} rows={NOTICE_ROWS} />
        </div>
      </SkeletonRegion>
    );
  }

  return (
    <div data-slot="files-masterlist" className={MASTERLIST_LAYOUT}>
      <SkeletonRegion label="Loading 202 Files" className="grid min-w-0 gap-4">
        <ListingToolbarSkeleton filters={0} />
        <TableCard footer={<ListingPaginationSkeleton />}>
          <div className="max-sm:[&_thead]:h-[41px] sm:[&_thead_th]:h-11.25">
            <DataTableSkeleton headings={MASTERLIST_HEADINGS} rows={MASTERLIST_ROWS} hasSort personColumn />
          </div>
        </TableCard>
      </SkeletonRegion>
    </div>
  );
}
