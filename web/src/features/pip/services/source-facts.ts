/*
 * What of a source row reaches the browser. A row also holds the frozen result, target, score, and
 * criteria of the evaluation, which no client component draws, and a client prop travels in the page
 * payload. A new column stays on the server until it is named here.
 */
import { improvementPlanSourceDtoSchema } from "@pms/shared-types";
import type { z } from "zod";

export const planSourceFactsSchema = improvementPlanSourceDtoSchema.pick({
  sourceId: true,
  indicatorName: true,
  evaluationName: true,
  coveredByWeekId: true,
  exclusionReason: true,
  isReferralReviewed: true,
});
export type PlanSourceFacts = z.infer<typeof planSourceFactsSchema>;

/** Call on the server, where the sources go to a client component. */
export const planSourceFacts = (sources: readonly unknown[]): PlanSourceFacts[] => planSourceFactsSchema.array().parse(sources);
