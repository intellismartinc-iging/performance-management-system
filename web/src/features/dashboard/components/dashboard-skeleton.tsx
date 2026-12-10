"use client";

import type { ReactNode } from "react";

import { MetricCardSkeleton } from "@/components/molecules/metric-card";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { BarChartSkeleton } from "@/components/organisms/bar-chart";
import { DonutChartSkeleton } from "@/components/organisms/donut-chart";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DASHBOARD_BOARD_CLASS,
  DASHBOARD_CARDS_CLASS,
  DASHBOARD_CHARTS_CLASS,
  DASHBOARD_FILTER_CLASS,
  DASHBOARD_LIST_BODY_CLASS,
  DASHBOARD_LIST_CLASS,
  DASHBOARD_LISTS_CLASS,
  DASHBOARD_PAGE_CLASS,
  DASHBOARD_ROW_CLASS,
} from "@/features/dashboard/components/dashboard-layout";
import { DASHBOARD_HEADER, DEADLINES_TITLE, METRIC_LABELS, NEXT_ACTIONS_TITLE, VIEW_COPY } from "@/features/dashboard/services/dashboard-copy";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";

function PanelSkeleton({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <h2 className="text-pms-body font-semibold">{title}</h2>
        {children}
      </CardContent>
    </Card>
  );
}

function RowsSkeleton({ rows }: { rows: number }) {
  return (
    <div aria-hidden="true" className="flex flex-1 flex-col justify-around gap-4">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-8 w-full" />
      ))}
    </div>
  );
}

/** Three rows of three lines, in the boxes of the real work lists. */
function WorkRowsSkeleton() {
  return (
    <div data-slot="work-list" className={DASHBOARD_LIST_BODY_CLASS}>
    <ul aria-hidden="true" className={DASHBOARD_LIST_CLASS}>
      {[0, 1, 2].map((row) => (
        <li key={row} className={DASHBOARD_ROW_CLASS}>
          <div className="min-w-0">
            {["w-48", "w-36", "w-32"].map((width) => (
              <div key={width} className="flex h-[1lh] items-center text-pms-label">
                <Skeleton className={`h-3 max-w-full ${width}`} />
              </div>
            ))}
          </div>
          <Skeleton className="h-4 w-16 shrink-0" />
        </li>
      ))}
    </ul>
    </div>
  );
}

function BoardShapes() {
  const view = useWorkspaceRole() ?? "employee";
  const copy = VIEW_COPY[view];

  return (
    <div className={DASHBOARD_BOARD_CLASS}>
      <div className={DASHBOARD_CARDS_CLASS}>
        {copy.metrics.map((key) => (
          <MetricCardSkeleton key={key} label={METRIC_LABELS[key]} />
        ))}
      </div>
      <div className={DASHBOARD_CHARTS_CLASS}>
        <PanelSkeleton title={copy.goals}>
          <div data-slot="skeleton-headline" className="grid">
            <Skeleton className="h-[1lh] w-20 text-pms-metric" />
            <div className="flex h-[1lh] items-center text-pms-label">
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <div className="flex flex-1 flex-col">
            <BarChartSkeleton />
          </div>
        </PanelSkeleton>
        <PanelSkeleton title={copy.reviews}>
          <DonutChartSkeleton legendItems={copy.hasOverdueSlice ? 6 : 5} />
        </PanelSkeleton>
        <PanelSkeleton title={copy.progress.title}>
          <RowsSkeleton rows={copy.progress.rows} />
        </PanelSkeleton>
      </div>
      <div className={DASHBOARD_LISTS_CLASS}>
        <PanelSkeleton title={NEXT_ACTIONS_TITLE}>
          <WorkRowsSkeleton />
        </PanelSkeleton>
        <PanelSkeleton title={DEADLINES_TITLE}>
          <WorkRowsSkeleton />
        </PanelSkeleton>
      </div>
    </div>
  );
}

/** The board while a new period loads: the header and the filter stay above it. */
export function DashboardBoardSkeleton() {
  return (
    <SkeletonRegion label="Loading your dashboard" className="flex flex-1 flex-col">
      <BoardShapes />
    </SkeletonRegion>
  );
}

/** The whole page, before the address is read. */
export function DashboardSkeleton() {
  return (
    <SkeletonRegion label="Loading your dashboard" className={DASHBOARD_PAGE_CLASS}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-pms-page-title">{DASHBOARD_HEADER.title}</h1>
          <p className="mt-2 max-w-pms-copy text-pms-table text-(color:--pms-subtitle)">{DASHBOARD_HEADER.description}</p>
        </div>
        <Skeleton className={`min-h-pms-touch rounded-pms-control ${DASHBOARD_FILTER_CLASS}`} />
      </header>
      <BoardShapes />
    </SkeletonRegion>
  );
}
