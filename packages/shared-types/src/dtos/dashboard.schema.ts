import { z } from "zod";

import { dateOnlySchema, idSchema, timestampSchema } from "../common.js";

/** `GET /dashboards/me`: the period, both days included. The account decides the view. */
export const dashboardQuerySchema = z
  .strictObject({ from: dateOnlySchema, to: dateOnlySchema })
  .refine(({ from, to }) => from <= to, {
    path: ["to"],
    message: "The end date must not be before the start date.",
  });
export type DashboardQueryDto = z.infer<typeof dashboardQuerySchema>;

export const DASHBOARD_VIEWS = ["hr", "manager", "employee"] as const;

/** The metric cards of all three views. Each view shows four of them. */
export const DASHBOARD_METRICS = [
  "active_assessments",
  "completed_assessments",
  "assigned_assessments",
  "pending_assessments",
  "overdue_assessments",
  "awaiting_verification",
  "overdue_work",
  "assigned_goals",
  "pending_goals",
] as const;
export type DashboardMetric = (typeof DASHBOARD_METRICS)[number];

export const DASHBOARD_ACTION_KINDS = [
  "hr_assessment",
  "manager_assessment",
  "self_assessment",
  "verify_goals",
  "goal_report",
  "cycle_setup",
] as const;

export const DASHBOARD_DEADLINE_KINDS = [
  "hr_assessment",
  "manager_assessment",
  "self_assessment",
  "goal_report",
  "goal_verification",
] as const;

const countSchema = z.number().int().nonnegative();

const dashboardActionSchema = z.object({
  kind: z.enum(DASHBOARD_ACTION_KINDS),
  /** The assignment, the accomplishment record, or the cycle that the kind names. */
  targetId: idSchema,
  cycleId: idSchema,
  cycleName: z.string(),
  subjectName: z.string().nullable(),
  subjectCode: z.string().nullable(),
  goalCount: countSchema.nullable(),
  dueDate: timestampSchema.nullable(),
  /** The work can be done now. */
  isOpen: z.boolean(),
});
export type DashboardActionDto = z.infer<typeof dashboardActionSchema>;

const dashboardDeadlineSchema = z.object({
  kind: z.enum(DASHBOARD_DEADLINE_KINDS),
  cycleName: z.string(),
  dueDate: timestampSchema,
});
export type DashboardDeadlineDto = z.infer<typeof dashboardDeadlineSchema>;

export const dashboardDtoSchema = z.object({
  view: z.enum(DASHBOARD_VIEWS),
  metrics: z
    .array(z.object({ key: z.enum(DASHBOARD_METRICS), value: countSchema }))
    .length(4),
  goalStatus: z.object({
    draft: countSchema,
    submitted: countSchema,
    returned: countSchema,
    verified: countSchema,
  }),
  reviewStatus: z.object({
    not_started: countSchema,
    in_progress: countSchema,
    submitted: countSchema,
    completed: countSchema,
    locked: countSchema,
    overdue: countSchema,
  }),
  /** The side panel: a department name, a plan state, or a part of the own progress. */
  progress: z.array(
    z.object({ key: z.string().min(1), done: countSchema, total: countSchema }),
  ),
  nextActions: z.array(dashboardActionSchema).max(3),
  deadlines: z.array(dashboardDeadlineSchema).max(3),
});
export type DashboardDto = z.infer<typeof dashboardDtoSchema>;
export type DashboardView = DashboardDto["view"];
