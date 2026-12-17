import type { ReviewTone } from "@/constants/review-tones";
import { TIERS } from "@/features/review-templates/services/scoring-tiers";
import { formatScore } from "@/utils/format-score";

type Level = (typeof TIERS)[number]["score"];

/** The status color families, as the design gives the pills (the designer is to confirm, question 12). */
const TONES = { 5: "assigned", 4: "complete", 3: "queued", 2: "active", 1: "alert" } as const satisfies Record<Level, ReviewTone>;

/** The level of a rating: the score as the page shows it (two decimals), rounded down, from 1 to 5. */
export function ratingTierOf(score: number | null) {
  if (score === null) return null;
  // The same rounding as the number that the page shows.
  const shown = Number(formatScore(score).split(" ")[0]);
  const level = Math.min(5, Math.max(1, Math.floor(shown))) as Level;
  return { score: level, tone: TONES[level], label: TIERS.find((tier) => tier.score === level)!.label };
}
