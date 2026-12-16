/**
 * The status tones shared by badges, timelines, and charts. A tone names a meaning, and
 * styles/colors.css gives it one family of the designer's document. Class names are written
 * out in full so Tailwind can detect them.
 */
export type ReviewTone = "neutral" | "active" | "queued" | "assigned" | "complete" | "returned" | "alert";

/** The fill of a tone, and the color of its edge (drawn where the element has a border). */
export const REVIEW_TONE_SURFACE_CLASS = {
  neutral: "bg-(--pms-review-neutral-surface) border-(color:--pms-review-neutral-border)",
  active: "bg-(--pms-review-active-surface) border-(color:--pms-review-active-border)",
  queued: "bg-(--pms-review-queued-surface) border-(color:--pms-review-queued-border)",
  assigned: "bg-(--pms-review-assigned-surface) border-(color:--pms-review-assigned-border)",
  complete: "bg-(--pms-review-complete-surface) border-(color:--pms-review-complete-border)",
  returned: "bg-(--pms-review-returned-surface) border-(color:--pms-review-returned-border)",
  alert: "bg-(--pms-review-alert-surface) border-(color:--pms-review-alert-border)",
} as const satisfies Record<ReviewTone, string>;

/** Text on the surface of the same tone. */
export const REVIEW_TONE_INK_CLASS = {
  neutral: "text-(color:--pms-review-neutral-ink)",
  active: "text-(color:--pms-review-active-ink)",
  queued: "text-(color:--pms-review-queued-ink)",
  assigned: "text-(color:--pms-review-assigned-ink)",
  complete: "text-(color:--pms-review-complete-ink)",
  returned: "text-(color:--pms-review-returned-ink)",
  alert: "text-(color:--pms-review-alert-ink)",
} as const satisfies Record<ReviewTone, string>;

export const REVIEW_TONE_ACCENT_CLASS = {
  neutral: "bg-(--pms-review-neutral-accent)",
  active: "bg-(--pms-review-active-accent)",
  queued: "bg-(--pms-review-queued-accent)",
  assigned: "bg-(--pms-review-assigned-accent)",
  complete: "bg-(--pms-review-complete-accent)",
  returned: "bg-(--pms-review-returned-accent)",
  alert: "bg-(--pms-review-alert-accent)",
} as const satisfies Record<ReviewTone, string>;

/** CSS color values for SVG fills and inline styles. */
export const REVIEW_TONE_ACCENT_COLOR = {
  neutral: "var(--pms-review-neutral-accent)",
  active: "var(--pms-review-active-accent)",
  queued: "var(--pms-review-queued-accent)",
  assigned: "var(--pms-review-assigned-accent)",
  complete: "var(--pms-review-complete-accent)",
  returned: "var(--pms-review-returned-accent)",
  alert: "var(--pms-review-alert-accent)",
} as const satisfies Record<ReviewTone, string>;
