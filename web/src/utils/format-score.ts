/** A score out of five, rounded to two decimals with halves rounded up. */
export function formatScore(score: number | null): string {
  if (score === null) return "Not rated";
  const rounded = Math.round(Number((score * 100).toFixed(6))) / 100;
  return `${rounded.toFixed(2)} / 5`;
}
