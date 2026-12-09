import type { FieldSkeletonSpec } from "@/components/molecules/field-skeleton";

/**
 * The fields of the PIP forms, for their loading states: the real labels, and the kind of control.
 * A test keeps them equal to the labels of the real forms.
 */
export const ENROLL_PAIR: readonly FieldSkeletonSpec[] = [
  { label: "Employee", kind: "select", required: true },
  { label: "Source KPI Evaluation", kind: "select" },
];
export const ENROLL_TEXT: readonly FieldSkeletonSpec[] = [
  { label: "Plan Title", kind: "input", required: true },
  { label: "Enrollment Reason", kind: "textarea", required: true },
];
/** The two fields of the plan details of the planning page. */
export const PLAN_DETAILS: readonly FieldSkeletonSpec[] = ENROLL_TEXT;

/** The weekly section: two columns of short fields, then the long texts. */
export const WEEK_PAIRS: readonly FieldSkeletonSpec[] = [
  { label: "Section Title", kind: "input", required: true },
  { label: "Focus Indicator", kind: "select", required: true },
  { label: "Week Start", kind: "input", required: true },
  { label: "Week Ending", kind: "input" },
  { label: "Target Value", kind: "input", required: true },
  { label: "Measurement Unit", kind: "input", required: true },
  { label: "Direction", kind: "select", required: true },
];
export const WEEK_TEXTS: readonly FieldSkeletonSpec[] = [
  { label: "Improvement Goal", kind: "textarea", required: true },
  { label: "Actions and Deliverables", kind: "textarea" },
  { label: "Manager Support / Resources", kind: "textarea" },
];
