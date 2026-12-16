import { ACCOMPLISHMENT_STATUSES, EVALUATION_STATUSES } from "@pms/shared-types";
import { describe, expect, it } from "vitest";

import { ACCOMPLISHMENT_STATUS_LABELS, EVALUATION_STATUS_LABELS } from "@/constants/domain-labels";
import { GOAL_CHART_CONFIG, REVIEW_CHART_CONFIG } from "@/features/dashboard/services/chart-config";

describe("dashboard chart configs", () => {
  it("names every goal status with the word of the app, in workflow order", () => {
    expect(Object.keys(GOAL_CHART_CONFIG)).toEqual([...ACCOMPLISHMENT_STATUSES]);
    for (const status of ACCOMPLISHMENT_STATUSES) {
      expect(GOAL_CHART_CONFIG[status].label).toBe(ACCOMPLISHMENT_STATUS_LABELS[status]);
    }
  });

  it("lists the review slices in the order of the legend, with Overdue before Locked", () => {
    expect(Object.keys(REVIEW_CHART_CONFIG)).toEqual(["not_started", "in_progress", "submitted", "completed", "overdue", "locked"]);
    for (const status of EVALUATION_STATUSES) {
      expect(REVIEW_CHART_CONFIG[status].label).toBe(EVALUATION_STATUS_LABELS[status]);
    }
  });

  it("uses the chart colors of the status families: Not Started and Locked are both gray", () => {
    const colors = [...Object.values(GOAL_CHART_CONFIG), ...Object.values(REVIEW_CHART_CONFIG)].map((entry) => entry.color);

    for (const color of colors) expect(color).toMatch(/^var\(--pms-review-[a-z]+-accent\)$/);
    expect(REVIEW_CHART_CONFIG.not_started.color).toBe("var(--pms-review-neutral-accent)");
    expect(REVIEW_CHART_CONFIG.locked.color).toBe("var(--pms-review-neutral-accent)");
  });
});
