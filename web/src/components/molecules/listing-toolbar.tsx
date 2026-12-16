"use client";

import type { ReactNode } from "react";
import { SearchField } from "@/components/molecules/search-field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface ListingToolbarProps {
  searchLabel: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: ReactNode;
  onClear?: () => void;
  /** What stands last, after the filters: an export, for example. */
  trailing?: ReactNode;
}

export function ListingToolbar({
  searchLabel,
  searchValue,
  onSearchChange,
  filters,
  onClear,
  trailing,
}: ListingToolbarProps) {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-start gap-2">
      <div className="w-full min-w-0 sm:w-64">
        <SearchField
          label={searchLabel}
          value={searchValue}
          placeholder="Search"
          onChange={(event) => onSearchChange(event.currentTarget.value)}
        />
      </div>
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-1 sm:justify-end">
        {filters}
        {onClear && (
          <Button
            type="button"
            variant="ghost"
            className="min-h-pms-touch rounded-pms-control"
            onClick={onClear}
          >
            Clear Filters
          </Button>
        )}
        {trailing}
      </div>
    </div>
  );
}

interface ListingToolbarSkeletonProps {
  filters?: number;
  /**
   * The "All ..." word of each filter. The real boxes grow with their words, so a bar holds its word
   * as invisible text and takes the same width. Without it, each bar is 12rem wide.
   */
  labels?: readonly string[];
  /** A control that is not a select stands after the filters (a date range, 16rem wide). */
  hasExtra?: boolean;
  /** The place of the control that stands last, as `trailing` does in the real toolbar. */
  trailing?: ReactNode;
}

/** Search field at the start and filter selects at the end, each of touch height. */
export function ListingToolbarSkeleton({ filters = 2, labels, hasExtra = false, trailing }: ListingToolbarSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="flex w-full min-w-0 flex-wrap items-start gap-2"
    >
      <Skeleton className="h-pms-touch w-full rounded-pms-control sm:w-64" />
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-1 sm:justify-end">
        {labels
          ? labels.map((label) => (
              <div key={label} data-slot="skeleton-filter" className="w-full min-w-0 sm:w-auto sm:min-w-48">
                {/* The box of a real select trigger: pl-2.5, pr-2, a 16 px arrow, and a 6 px gap. */}
                <Skeleton className="flex min-h-pms-touch w-full items-center rounded-pms-control py-2 ps-2.5 pe-8">
                  <span className="invisible text-sm whitespace-nowrap">{label}</span>
                </Skeleton>
              </div>
            ))
          : Array.from({ length: filters }, (_, index) => (
              <Skeleton key={index} className="h-pms-touch w-full rounded-pms-control sm:w-48" />
            ))}
        {hasExtra && <Skeleton className="h-pms-touch w-full rounded-pms-control sm:w-64" />}
        {trailing}
      </div>
    </div>
  );
}
