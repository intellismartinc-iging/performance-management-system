import type { DashboardQueryDto } from "@pms/shared-types";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/molecules/page-header";
import { DashboardBoard } from "@/features/dashboard/components/dashboard-board";
import { DashboardFilter } from "@/features/dashboard/components/dashboard-filter";
import { DASHBOARD_PAGE_CLASS } from "@/features/dashboard/components/dashboard-layout";
import { DashboardNotice } from "@/features/dashboard/components/dashboard-notice";
import { DashboardBoardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { DASHBOARD_HEADER } from "@/features/dashboard/services/dashboard-copy";
import { parseDashboardParams } from "@/features/dashboard/services/dashboard-period";
import { getDashboard } from "@/features/dashboard/services/dashboard-reader";
import { workspaceDay } from "@/utils/workspace-date";

type RawSearchParams = Record<string, string | string[] | undefined>;

export async function DashboardData({ period, today }: { period: DashboardQueryDto; today: string }) {
  const result = await getDashboard(period);
  return result.kind === "ok" ? <DashboardBoard dashboard={result.data} today={today} /> : <DashboardNotice kind={result.kind} />;
}

export async function DashboardContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const raw = await searchParams;
  // "Today" is read at request time: the presets count from it.
  await connection();
  const today = workspaceDay(new Date());
  const selection = parseDashboardParams(raw, today);
  const key = `${selection.from}:${selection.to}`;

  return (
    <div className={DASHBOARD_PAGE_CLASS}>
      <PageHeader
        title={DASHBOARD_HEADER.title}
        description={DASHBOARD_HEADER.description}
        actions={<DashboardFilter key={selection.preset} selection={selection} today={today} />}
      />
      {/* Keyed by the days: a new period shows the skeleton, and its numbers draw again. */}
      <Suspense key={key} fallback={<DashboardBoardSkeleton />}>
        <DashboardData period={{ from: selection.from, to: selection.to }} today={today} />
      </Suspense>
    </div>
  );
}
