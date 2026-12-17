import type { EvaluationStatus } from "@pms/shared-types";
import { LockIcon } from "lucide-react";

import {
  ACCOMPLISHMENT_STATUS_LABELS,
  ACCOMPLISHMENT_STATUS_TONES,
  EVALUATION_STATUS_LABELS,
  EVALUATION_STATUS_TONES,
} from "@/constants/domain-labels";
import { REVIEW_TONE_ACCENT_COLOR } from "@/constants/review-tones";

const goal = (status: keyof typeof ACCOMPLISHMENT_STATUS_LABELS) => ({
  label: ACCOMPLISHMENT_STATUS_LABELS[status],
  color: REVIEW_TONE_ACCENT_COLOR[ACCOMPLISHMENT_STATUS_TONES[status]],
});

const review = (status: EvaluationStatus) => ({
  label: EVALUATION_STATUS_LABELS[status],
  color: REVIEW_TONE_ACCENT_COLOR[EVALUATION_STATUS_TONES[status]],
});

/** The bars of "Goal Accomplishment Status", in workflow order. */
export const GOAL_CHART_CONFIG = {
  draft: goal("draft"),
  submitted: goal("submitted"),
  returned: goal("returned"),
  verified: goal("verified"),
};

/**
 * The slices of "Review Status", in the order of the legend. Locked and Not Started are both gray, as
 * the color document of the designer says, so Locked carries a lock in the legend and the tooltip.
 */
export const REVIEW_CHART_CONFIG = {
  not_started: { label: EVALUATION_STATUS_LABELS.not_started, color: REVIEW_TONE_ACCENT_COLOR.neutral },
  in_progress: review("in_progress"),
  submitted: review("submitted"),
  completed: review("completed"),
  overdue: { label: "Overdue", color: REVIEW_TONE_ACCENT_COLOR.alert },
  locked: { ...review("locked"), icon: LockIcon },
};
