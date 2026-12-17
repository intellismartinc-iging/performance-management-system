import { describe, expect, it } from "vitest";

import { ratingTierOf } from "@/features/review-cycles/services/rating-tier";

describe("the level of a rating", () => {
  it.each([
    [5, 5, "assigned", "Outstanding"],
    [4.32, 4, "complete", "Above Target"],
    [3.4, 3, "queued", "On Target"],
    [2.1, 2, "active", "Approaching"],
    [1.5, 1, "alert", "Unsatisfactory"],
    // The page shows 4.996 as 5.00, so it takes the level of 5.
    [4.996, 5, "assigned", "Outstanding"],
    [4.994, 4, "complete", "Above Target"],
    [0.4, 1, "alert", "Unsatisfactory"],
    // A weighted mean a hair under 4.995 shows as 5.00, so it takes the level of 5.
    [4.994999999999, 5, "assigned", "Outstanding"],
  ])("reads %f as level %i", (score, level, tone, label) => {
    expect(ratingTierOf(score)).toEqual({ score: level, tone, label });
  });

  it("has none for a missing score", () => {
    expect(ratingTierOf(null)).toBeNull();
  });
});
