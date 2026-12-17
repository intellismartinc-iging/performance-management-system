import { describe, expect, it } from "vitest";

import { contentOf } from "@/features/review-cycles/services/stage-content";

const BOTH = { usesGoals: true, usesBehavioral: true };

describe("what a stage answers", () => {
  it.each(["self", "manager", "hr"] as const)("shows %s both chosen components", (kind) => {
    expect(contentOf(kind, BOTH)).toEqual(["Goals Performance", "Behavioral Performance"]);
  });

  it.each(["peer", "upward"] as const)("never shows %s the goals", (kind) => {
    expect(contentOf(kind, BOTH)).toEqual(["Behavioral Performance"]);
    expect(contentOf(kind, { usesGoals: true, usesBehavioral: false })).toEqual([]);
  });
});
