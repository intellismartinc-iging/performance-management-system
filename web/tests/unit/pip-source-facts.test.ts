import { describe, expect, it } from "vitest";

import { planSourceFactsSchema } from "@/features/pip/services/source-facts";

describe("planSourceFactsSchema", () => {
  // Every field named here reaches the browser: a new one is a decision, not a side effect.
  it("names what of a source row may leave the server", () => {
    expect(Object.keys(planSourceFactsSchema.shape).sort()).toEqual(
      ["coveredByWeekId", "evaluationName", "exclusionReason", "indicatorName", "isReferralReviewed", "sourceId"],
    );
  });
});
