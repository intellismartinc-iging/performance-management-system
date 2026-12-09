"use client";

import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TEMPLATE_PAGE_SIZES } from "@/features/review-templates/services/goal-template-selection";
import { useStoredPageSize } from "@/hooks/use-stored-page-size";
import { ToolbarTableSkeleton } from "@/components/organisms/toolbar-table-skeleton";

/** The headings of the two template lists. A test keeps them equal to the real tables. */
const GOAL_HEADINGS = ["Template Name", "Applicable Position", "Indicators", "Last Updated", "Status"] as const;
const BEHAVIORAL_HEADINGS = ["Template Name", "Description", "Questions", "Last Updated", "Status"] as const;

/** The KPI list draws as many rows as the person chose: the page reads the same cookie. */
export function GoalTemplateListSkeleton() {
  const rows = useStoredPageSize(TEMPLATE_PAGE_SIZES, TEMPLATE_PAGE_SIZES[0]);
  return (
    <SkeletonRegion label="Loading the templates" className="grid min-w-0">
      <ToolbarTableSkeleton labels={["All Statuses"]} headings={GOAL_HEADINGS} rows={rows} hasSort hasPills gap="gap-5" />
    </SkeletonRegion>
  );
}

export function BehavioralTemplateListSkeleton() {
  return (
    <SkeletonRegion label="Loading the templates" className="grid min-w-0">
      <ToolbarTableSkeleton labels={["All Statuses"]} headings={BEHAVIORAL_HEADINGS} hasSort hasPills />
    </SkeletonRegion>
  );
}
