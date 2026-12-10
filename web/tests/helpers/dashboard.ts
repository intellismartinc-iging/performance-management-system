import type { DashboardDto, DashboardView } from "@pms/shared-types";

const guid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const METRICS = {
  hr: ["active_assessments", "pending_assessments", "overdue_assessments", "completed_assessments"],
  manager: ["assigned_assessments", "pending_assessments", "awaiting_verification", "overdue_work"],
  employee: ["assigned_goals", "pending_goals", "pending_assessments", "overdue_assessments"],
} as const;
const PROGRESS_KEYS = {
  hr: [],
  manager: ["awaiting_planning", "active", "completed", "completed_with_exclusions", "not_met", "cancelled"],
  employee: ["goal_accomplishment", "self_assessment", "behavioral_assessment"],
} as const;

/** What the API sends an account with no work at all. */
export function emptyDashboard(view: DashboardView): DashboardDto {
  return {
    view,
    metrics: METRICS[view].map((key) => ({ key, value: 0 })),
    goalStatus: { draft: 0, submitted: 0, returned: 0, verified: 0 },
    reviewStatus: { not_started: 0, in_progress: 0, submitted: 0, completed: 0, locked: 0, overdue: 0 },
    progress: PROGRESS_KEYS[view].map((key) => ({ key, done: 0, total: 0 })),
    nextActions: [],
    deadlines: [],
  };
}

export function fullDashboard(view: DashboardView): DashboardDto {
  const empty = emptyDashboard(view);
  return {
    ...empty,
    metrics: empty.metrics.map((metric, index) => ({ ...metric, value: [24, 8, 4, 12][index] })),
    goalStatus: { draft: 1, submitted: 1, returned: 1, verified: 3 },
    reviewStatus: { not_started: 3, in_progress: 4, submitted: 5, completed: 4, locked: 2, overdue: 0 },
    progress:
      view === "hr"
        ? [{ key: "Design", done: 6, total: 9 }, { key: "Human Resources", done: 0, total: 0 }]
        : empty.progress.map((row) => ({ ...row, done: 1, total: 3 })),
    nextActions: [
      { kind: "verify_goals", targetId: guid(1), cycleId: guid(9), cycleName: "Q4 Review", subjectName: "Maria Cruz", subjectCode: "EMP-0012", goalCount: 3, dueDate: "2026-12-11T09:00:00.000Z", isOpen: true },
      { kind: "self_assessment", targetId: guid(2), cycleId: guid(9), cycleName: "Q4 Review", subjectName: null, subjectCode: null, goalCount: null, dueDate: "2026-12-11T09:00:00.000Z", isOpen: false },
      { kind: "cycle_setup", targetId: guid(3), cycleId: guid(3), cycleName: "Next Review", subjectName: null, subjectCode: null, goalCount: null, dueDate: null, isOpen: true },
    ],
    deadlines: [
      { kind: "goal_report", cycleName: "Q4 Review", dueDate: "2026-12-10T09:00:00.000Z" },
      { kind: "self_assessment", cycleName: "Q4 Review", dueDate: "2026-12-11T09:00:00.000Z" },
      { kind: "goal_verification", cycleName: "Q1 Review", dueDate: "2026-12-18T09:00:00.000Z" },
    ],
  };
}
