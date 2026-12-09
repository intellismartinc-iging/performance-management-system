"use client";

import { ChevronLeftIcon } from "lucide-react";
import type { ReactNode } from "react";

import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { FieldSkeleton } from "@/components/molecules/field-skeleton";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { ToolbarTableSkeleton } from "@/components/organisms/toolbar-table-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

/** The headings of `AccomplishmentsTable`, for the reports of the caller and for those of others. A test keeps them equal. */
const OWN_HEADINGS = ["Review Cycle", "KPI Goal Template", "Accomplishment Status"] as const;
const TEAM_HEADINGS = ["Employee", "Position", "Review Cycle", "KPI Goal Template", "Accomplishment Status"] as const;
const SUMMARY_LABELS = ["Review Cycle", "Evaluation Period", "Accomplishment Deadline", "Verification Deadline"] as const;
const INDICATOR_HEADINGS = ["Performance Indicator", "Measurement Unit", "Target", "Actual Result", "Status", "Remarks"] as const;
const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";

function Section({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <h2 className="text-pms-section-title">{caption}</h2>
      {children}
    </div>
  );
}

/**
 * The record of one KPI report: the choice of cycle (an employee) or a way back (anyone else), the
 * summary, the indicators, and the buttons.
 */
export function GoalRecordSkeleton({ hasChoices = false }: { hasChoices?: boolean }) {
  return (
    <SkeletonRegion label="Loading the report" className="grid min-w-0 gap-4">
      {hasChoices ? (
        <div className="max-w-pms-copy">
          <FieldSkeleton field={{ label: "Review Cycle", kind: "select" }} />
        </div>
      ) : (
        <span className={buttonVariants({ variant: "ghost", className: "min-h-pms-touch w-fit rounded-pms-control text-pms-label text-muted-foreground" })}>
          <ChevronLeftIcon aria-hidden="true" />
          Back to Goals
        </span>
      )}
      <section aria-hidden="true" className={CARD}>
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="grid min-w-0 gap-1">
            <Skeleton className="h-[1lh] w-56 text-pms-section-title" />
            <Skeleton className="h-[1lh] w-72 max-w-full text-pms-label" />
          </div>
          <Skeleton className="h-6 w-24 rounded-pms-tag" />
        </div>
        <DefinitionGrid columns={3} items={SUMMARY_LABELS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
      </section>
      <section aria-hidden="true" className={CARD}>
        <DataTableSkeleton headings={INDICATOR_HEADINGS} rows={3} />
      </section>
      <div aria-hidden="true" className="flex flex-wrap justify-end gap-2">
        <Skeleton data-slot="skeleton-action" className="h-pms-touch w-32 rounded-pms-control" />
        <Skeleton data-slot="skeleton-action" className="h-pms-touch w-52 rounded-pms-control" />
      </div>
    </SkeletonRegion>
  );
}

/** The loading state of Goals: the lists of a manager or HR, or the own record of an employee. */
export function GoalsSkeleton() {
  const role = useWorkspaceRole();
  if (role === "employee") return <GoalRecordSkeleton hasChoices />;

  return (
    <SkeletonRegion label="Loading your goals" className="grid min-w-0 gap-6">
      {role === "manager" && (
        <Section caption="Your reports">
          <TableCard>
            <div className="max-sm:[&_tbody_td]:h-[52px] sm:[&_tbody_td]:h-12.5">
              <DataTableSkeleton headings={OWN_HEADINGS} rows={2} />
            </div>
          </TableCard>
        </Section>
      )}
      <Section caption={role === "hr" ? "All employees" : "Your team"}>
        <ToolbarTableSkeleton labels={["All cycles", "All Statuses"]} headings={TEAM_HEADINGS} hasPills />
      </Section>
    </SkeletonRegion>
  );
}
