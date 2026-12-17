"use client";

import type { DashboardDto } from "@pms/shared-types";

import { CountUp } from "@/components/atoms/count-up";
import { BarChart } from "@/components/organisms/bar-chart";
import { DonutChart } from "@/components/organisms/donut-chart";
import { Panel, PanelEmpty } from "@/features/dashboard/components/panel";
import { GOAL_CHART_CONFIG, REVIEW_CHART_CONFIG } from "@/features/dashboard/services/chart-config";
import { VIEW_COPY } from "@/features/dashboard/services/dashboard-copy";

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const share = (part: number, total: number) => Math.round((part / total) * 100);

export function GoalStatusPanel({ title, goals }: { title: string; goals: DashboardDto["goalStatus"] }) {
  const total = sum(Object.values(goals));
  if (total === 0) {
    return (
      <Panel title={title}>
        <PanelEmpty message="No goal reports in this period." />
      </Panel>
    );
  }

  return (
    <Panel title={title}>
      <div className="flex items-start justify-between gap-3">
        <p className="grid">
          <span className="text-pms-metric">
            <CountUp value={share(goals.verified, total)} suffix="%" />
          </span>
          <span className="text-pms-label text-muted-foreground">completed</span>
        </p>
        <p className="grid justify-items-end">
          <span className="text-pms-label font-semibold text-primary">{`${goals.verified} Verified`}</span>
          <span className="text-pms-label text-muted-foreground">{`of ${total} total`}</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col">
        <BarChart label={title} config={GOAL_CHART_CONFIG} data={Object.entries(goals).map(([key, value]) => ({ key, value }))} />
      </div>
    </Panel>
  );
}

export function ReviewStatusPanel({ view, reviews }: { view: DashboardDto["view"]; reviews: DashboardDto["reviewStatus"] }) {
  const { reviews: title, hasOverdueSlice } = VIEW_COPY[view];
  const total = sum(Object.values(reviews));
  if (total === 0) {
    return (
      <Panel title={title}>
        <PanelEmpty message="No assessments in this period." />
      </Panel>
    );
  }
  const keys = (Object.keys(REVIEW_CHART_CONFIG) as (keyof typeof REVIEW_CHART_CONFIG)[]).filter((key) => hasOverdueSlice || key !== "overdue");

  return (
    <Panel title={title}>
      <div className="flex flex-1 flex-col">
        <DonutChart
          label={title}
          config={REVIEW_CHART_CONFIG}
          data={keys.map((key) => ({ key, value: reviews[key] }))}
          centerValue={share(reviews.submitted + reviews.completed, total)}
          centerCaption="Completed"
        />
      </div>
    </Panel>
  );
}
