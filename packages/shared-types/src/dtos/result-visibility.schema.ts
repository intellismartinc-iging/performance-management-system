import { z } from "zod";
import {
  EVALUATOR_TYPES,
  evaluatorTypeSchema,
  type EvaluatorType,
} from "../domain/evaluator-type.enum.js";

const stageVisibilitySchema = z.strictObject({
  perspective: evaluatorTypeSchema,
  employeeVisible: z.boolean(),
  managerVisible: z.boolean(),
});
export type StageVisibility = z.infer<typeof stageVisibilitySchema>;
export const stageVisibilityListSchema = z
  .array(stageVisibilitySchema)
  .min(1)
  .max(EVALUATOR_TYPES.length);

export function coversStages(
  stages: readonly { perspective: EvaluatorType }[],
  visibility: readonly StageVisibility[],
): boolean {
  const perspectives = new Set(stages.map(({ perspective }) => perspective));
  const choices = new Set(visibility.map(({ perspective }) => perspective));
  return (
    stages.length === perspectives.size &&
    visibility.length === choices.size &&
    choices.size === perspectives.size &&
    [...perspectives].every((perspective) => choices.has(perspective))
  );
}

/**
 * POST /review-cycles/:id/release: who reads the results, beside HR (PRD Cyc-001, Res-003). A
 * choice that is left out stays what the cycle holds.
 */
export const releaseResultsRequestSchema = z.object({
  employeeVisible: z.boolean().optional(),
  managerVisible: z.boolean().optional(),
});
export type ReleaseResultsRequestDto = z.infer<
  typeof releaseResultsRequestSchema
>;
