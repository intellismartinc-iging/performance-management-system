export { formatScore } from "@/utils/format-score";

/** A weight fraction as a percentage. */
export function formatWeight(weight: number): string {
  return `${Math.round(weight * 100)}%`;
}
