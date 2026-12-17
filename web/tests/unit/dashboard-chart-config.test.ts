import { ACCOMPLISHMENT_STATUSES, EVALUATION_STATUSES } from "@pms/shared-types";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { LockIcon } from "lucide-react";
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

  it("tells Locked from Not Started by a lock, since both are gray", () => {
    expect(REVIEW_CHART_CONFIG.locked).toHaveProperty("icon", LockIcon);
    expect(REVIEW_CHART_CONFIG.not_started).not.toHaveProperty("icon");
  });

  // An icon is a function, and a Server Component cannot hand a function to a Client Component:
  // the dashboard failed as a whole. No test in jsdom crosses that line, so the source is read.
  it("reaches the donut from a client module, since it holds an icon", () => {
    const panels = readFileSync(join(__dirname, "../../src/features/dashboard/components/chart-panels.tsx"), "utf8");

    expect(panels).toMatch(/^"use client";/);
  });
});
