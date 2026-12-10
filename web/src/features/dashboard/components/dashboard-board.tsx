import type { DashboardDto } from "@pms/shared-types";

import { CountUp } from "@/components/atoms/count-up";
import { MetricCard } from "@/components/molecules/metric-card";
import { CARD_HOVER_CLASS } from "@/constants/card-motion";
import { GoalStatusPanel, ReviewStatusPanel } from "@/features/dashboard/components/chart-panels";
import {
  DASHBOARD_BOARD_CLASS,
  DASHBOARD_CARDS_CLASS,
  DASHBOARD_CHARTS_CLASS,
  DASHBOARD_LISTS_CLASS,
} from "@/features/dashboard/components/dashboard-layout";
import { ProgressPanel } from "@/features/dashboard/components/progress-panel";
import { DeadlinesPanel, NextActionsPanel } from "@/features/dashboard/components/work-panels";
import { METRIC_LABELS, VIEW_COPY } from "@/features/dashboard/services/dashboard-copy";

/** One entrance for the whole board; the numbers and charts draw with it. */
const ENTRANCE_CLASS = "animate-in fade-in slide-in-from-bottom-2 duration-(--pms-motion-disclosure) motion-reduce:animate-none";

export function DashboardBoard({ dashboard, today }: { dashboard: DashboardDto; today: string }) {
  const { view } = dashboard;

  return (
    <div className={`${DASHBOARD_BOARD_CLASS} ${ENTRANCE_CLASS}`}>
      <div className={DASHBOARD_CARDS_CLASS}>
        {dashboard.metrics.map(({ key, value }) => (
          <MetricCard key={key} label={METRIC_LABELS[key]} value={<CountUp value={value} />} className={CARD_HOVER_CLASS} />
        ))}
      </div>
      <div className={DASHBOARD_CHARTS_CLASS}>
        <GoalStatusPanel title={VIEW_COPY[view].goals} goals={dashboard.goalStatus} />
        <ReviewStatusPanel view={view} reviews={dashboard.reviewStatus} />
        <ProgressPanel view={view} rows={dashboard.progress} />
      </div>
      <div className={DASHBOARD_LISTS_CLASS}>
        <NextActionsPanel actions={dashboard.nextActions} />
        <DeadlinesPanel deadlines={dashboard.deadlines} today={today} />
      </div>
    </div>
  );
}
