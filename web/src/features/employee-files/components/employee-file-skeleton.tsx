"use client";

import { useSearchParams } from "next/navigation";

import { BackLinkPlaceholder } from "@/components/molecules/back-link";
import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { PageHeader } from "@/components/molecules/page-header";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { FILES_BACK_LABEL } from "@/features/employee-files/components/files-page-frame";
import { SUMMARY_CARD_CLASS, SUMMARY_FACT_CLASS, SUMMARY_GRID_CLASS } from "@/features/employee-files/components/employee-file-summary";
import { EMPLOYEE_FILE_TITLE } from "@/features/employee-files/services/employee-names";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

/** The labels of the summary card, of the tabs, and of the notice table. A test keeps them equal to the real ones. */
const FACTS = ["Employee", "Department", "Position", "Assigned Manager"] as const;
const TABS = ["Journal Entries", "NTE Files"] as const;
const NOTICE_HEADINGS = ["Notice", "Category", "Explanation Deadline", "Issued", "Status"] as const;
/** The entries and the notices that a loading state draws: the count is not known before the data. */
const ENTRY_CARDS = 3;
const NOTICE_ROWS = 5;

function SummarySkeleton() {
  return (
    <section aria-hidden="true" className={SUMMARY_CARD_CLASS}>
      <dl className={SUMMARY_GRID_CLASS}>
        {FACTS.map((label, index) => (
          <div key={label} data-slot="skeleton-fact" className={SUMMARY_FACT_CLASS}>
            <Skeleton className={index === 0 ? "size-10 shrink-0 rounded-full" : "size-8 shrink-0 rounded-pms-control"} />
            <div className="grid min-w-0 gap-0.5">
              <dt data-slot="skeleton-fact-label" className="text-pms-label font-normal text-(color:--pms-subtitle)">
                {label}
              </dt>
              <dd>
                <Skeleton className="h-[1lh] w-28 text-pms-table" />
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

function EntryCardSkeleton() {
  return (
    <li data-slot="skeleton-entry" className="grid min-w-0 gap-2 rounded-pms-card border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="ms-auto h-[1lh] w-24 text-pms-label" />
      </div>
      <Skeleton className="h-[1lh] w-2/3 text-pms-table" />
      <Skeleton className="h-[1lh] w-full text-pms-table" />
      <Skeleton className="mt-2 h-[1lh] w-48 text-pms-label" />
    </li>
  );
}

/**
 * The loading state of the file of one employee: the box, the header (HR has the add button), the
 * summary, the tabs, and the list of the tab of the address.
 */
export function EmployeeFileSkeleton() {
  const role = useWorkspaceRole();
  const isNotices = useSearchParams().get("tab") === "nte";

  return (
    <SkeletonRegion label="Loading the employee file" className="grid min-w-0 gap-4">
      <BackLinkPlaceholder label={FILES_BACK_LABEL} />
      <PageHeader
        title={EMPLOYEE_FILE_TITLE}
        description="Confidential performance and compliance records."
        actions={
          role === "hr" && (
            <Skeleton aria-hidden="true" data-slot="skeleton-action" className={`h-pms-touch rounded-pms-control ${isNotices ? "w-30" : "w-43"}`} />
          )
        }
      />
      <SummarySkeleton />
      <div aria-hidden="true" className="flex min-w-0 border-b border-border">
        {TABS.map((label) => (
          <div key={label} data-slot="skeleton-tab" className="flex min-h-pms-touch items-center px-3">
            <span className="text-pms-label">{label}</span>
          </div>
        ))}
      </div>
      {isNotices ? (
        <div className="grid min-w-0 gap-4">
          <ListingToolbarSkeleton labels={["All Records"]} />
          <TableCard footer={<ListingPaginationSkeleton />}>
            {/* Each notice row holds a status pill: the same cell height as the PIP register (measured at 1440 px). */}
            <div className="max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5">
              <DataTableSkeleton headings={NOTICE_HEADINGS} rows={NOTICE_ROWS} />
            </div>
          </TableCard>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4">
          <ListingToolbarSkeleton labels={["All Records"]} hasExtra />
          <ul aria-hidden="true" className="grid min-w-0 gap-3">
            {Array.from({ length: ENTRY_CARDS }, (_, index) => (
              <EntryCardSkeleton key={index} />
            ))}
          </ul>
        </div>
      )}
    </SkeletonRegion>
  );
}
