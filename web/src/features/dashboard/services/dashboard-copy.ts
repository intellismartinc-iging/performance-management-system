import type { DashboardActionDto, DashboardDeadlineDto, DashboardMetric, DashboardView } from "@pms/shared-types";

import { PIP_STATUS_LABELS } from "@/constants/domain-labels";

/** The words of the dashboard. The page and its loading state read the same ones. */
export const DASHBOARD_HEADER = {
  title: "Dashboard",
  description: "Monitor review activity and goal progress across your organization.",
} as const;

export const METRIC_LABELS = {
  active_assessments: "Total Active Assessments",
  completed_assessments: "Completed Assessments",
  assigned_assessments: "Total Assigned Assessments",
  pending_assessments: "Pending Assessments",
  overdue_assessments: "Overdue Assessments",
  awaiting_verification: "Awaiting KPI Verification",
  overdue_work: "Overdue Assessments & Verifications",
  assigned_goals: "Total Assigned Goals",
  pending_goals: "Pending Goals",
} as const satisfies Record<DashboardMetric, string>;

export const VIEW_COPY = {
  hr: {
    metrics: ["active_assessments", "pending_assessments", "overdue_assessments", "completed_assessments"],
    goals: "Goal Accomplishment Status",
    reviews: "Review Status",
    progress: { title: "Review Completion by Department", href: "/reviews", rows: 5, nothing: "No assignments" },
    hasOverdueSlice: false,
  },
  manager: {
    metrics: ["assigned_assessments", "pending_assessments", "awaiting_verification", "overdue_work"],
    goals: "Team Goal Accomplishment Status",
    reviews: "Team Review Status",
    progress: { title: "PIP Overview", href: "/pip", rows: 6, nothing: "No plans" },
    hasOverdueSlice: true,
  },
  employee: {
    metrics: ["assigned_goals", "pending_goals", "pending_assessments", "overdue_assessments"],
    goals: "My Goal Accomplishment Status",
    reviews: "My Review Status",
    progress: { title: "My Overall Progress", href: "/reviews", rows: 3, nothing: "No assignments" },
    hasOverdueSlice: true,
  },
} as const satisfies Record<DashboardView, unknown>;

export const NEXT_ACTIONS_TITLE = "Next Actions";
export const DEADLINES_TITLE = "Upcoming Deadlines";

/** A row of the side panel by its key. A key that is not here is a department name. */
export const PROGRESS_LABELS: Readonly<Record<string, string>> = {
  awaiting_planning: PIP_STATUS_LABELS.awaiting_planning,
  active: PIP_STATUS_LABELS.active,
  completed: PIP_STATUS_LABELS.completed,
  completed_with_exclusions: "Completed with Exclusions",
  not_met: PIP_STATUS_LABELS.not_met,
  cancelled: PIP_STATUS_LABELS.cancelled,
  goal_accomplishment: "Goal Accomplishment",
  self_assessment: "Self-Assessment",
  behavioral_assessment: "Behavioral-Assessment",
};

export const ACTION_TITLES = {
  hr_assessment: "Complete HR Assessment",
  manager_assessment: "Complete Manager Assessment",
  self_assessment: "Complete Self-Assessment",
  verify_goals: "Verify Goal Accomplishments",
  goal_report: "Complete Goal Accomplishment",
  cycle_setup: "Complete Review Cycle Setup",
} as const satisfies Record<DashboardActionDto["kind"], string>;

export const DEADLINE_TITLES = {
  hr_assessment: "HR Assessment",
  manager_assessment: "Manager Assessment Submission Deadline",
  self_assessment: "Self-Assessment",
  goal_report: "Goal Accomplishment",
  goal_verification: "Goal Accomplishment Verification Deadline",
} as const satisfies Record<DashboardDeadlineDto["kind"], string>;
