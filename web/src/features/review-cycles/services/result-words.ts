import type { ResultDetailDto } from "@pms/shared-types";

export { formatScore } from "@/utils/format-score";

/** A weight fraction as a percentage. */
export function formatWeight(weight: number): string {
  return `${Math.round(weight * 100)}%`;
}

/** The components that count in a result: one with no weight does not apply to the cycle. */
export function performanceComponents(result: Pick<ResultDetailDto, "goalsScore" | "goalsWeight" | "behavioralScore" | "behavioralWeight">) {
  return [
    { id: "goals", name: "Goals Performance", score: result.goalsScore, weight: result.goalsWeight },
    { id: "behavioral", name: "Behavioral Performance", score: result.behavioralScore, weight: result.behavioralWeight },
  ].filter((component) => component.weight > 0);
}
