import type { FieldSkeletonSpec } from "@/components/molecules/field-skeleton";

/**
 * The fields of the record forms, for their loading states: the real labels, and the kind of control.
 * A test keeps them equal to the labels of the real forms.
 */
export const JOURNAL_FIELDS: readonly FieldSkeletonSpec[] = [
  { label: "Entry Date", kind: "date", required: true },
  { label: "Entry Type", kind: "select", required: true },
  { label: "Title", kind: "input", required: true, wide: true },
  { label: "Description/ Observation", kind: "textarea", required: true, wide: true, note: "An entry cannot be edited or deleted after you add it." },
  { label: "Recorded By", kind: "input" },
  { label: "Related Evaluation Cycle", kind: "select" },
];

export const NOTICE_FIELDS: readonly FieldSkeletonSpec[] = [
  { label: "Category", kind: "select", required: true },
  { label: "Explanation Deadline", kind: "date", required: true },
  { label: "Incident Date", kind: "date" },
  { label: "Reference", kind: "input" },
  { label: "Subject", kind: "input", required: true, wide: true },
  { label: "Notice Body", kind: "textarea", required: true, wide: true },
];
