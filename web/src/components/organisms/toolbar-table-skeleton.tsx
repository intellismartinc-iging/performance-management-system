import type { ReactNode } from "react";

import { ListingPaginationSkeleton } from "@/components/molecules/listing-pagination";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { TableCard } from "@/components/molecules/table-card";
import type { TableDensity } from "@/components/organisms/data-table-layout";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";

/** A heading with a sort button is taller than text, and a row with a status pill is taller than a bar (measured at 1440 px). */
const SORT_HEADER = "max-sm:[&_thead]:h-[41px] sm:[&_thead_th]:h-11.25";
const PILL_ROWS = "max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5";

interface ToolbarTableSkeletonProps {
  /** The "All ..." word of each filter. */
  labels: readonly string[];
  headings: readonly string[];
  rows?: number;
  /** A column holds a person: an avatar and a bar. */
  personColumn?: boolean;
  /** A heading holds a sort button. */
  hasSort?: boolean;
  /** Each row holds a status pill, so its cells are as tall as the register of PIP (measured at 1440 px). */
  hasPills?: boolean;
  hasPager?: boolean;
  /** The control that stands last in the row of the filters, such as an export. */
  trailing?: ReactNode;
  /** The gap between the parts, when the real list does not use the default of 1rem. */
  gap?: string;
  density?: TableDensity;
}

/** A search with its filters over a table and its pager: the shape of most lists, with the real words. */
export function ToolbarTableSkeleton({ labels, headings, rows = 10, personColumn, hasSort, hasPills, hasPager = true, trailing, gap = "gap-4", density }: ToolbarTableSkeletonProps) {
  return (
    <div className={`grid min-w-0 ${gap}`}>
      <ListingToolbarSkeleton labels={labels} trailing={trailing} />
      <TableCard footer={hasPager && <ListingPaginationSkeleton />}>
        <div className={[hasSort && SORT_HEADER, hasPills && PILL_ROWS].filter(Boolean).join(" ") || undefined}>
          <DataTableSkeleton headings={headings} rows={rows} personColumn={personColumn} hasSort={hasSort} density={density} />
        </div>
      </TableCard>
    </div>
  );
}
