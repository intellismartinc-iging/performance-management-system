import { Badge } from "@/components/ui/badge";
import { REVIEW_TONE_INK_CLASS, REVIEW_TONE_SURFACE_CLASS } from "@/constants/review-tones";
import { ratingTierOf } from "@/features/review-cycles/services/rating-tier";
import { formatScore } from "@/utils/format-score";

/** A score with its scale: "4.20 / 5", the scale smaller and gray. */
export function Score({ score }: { score: number | null }) {
  const [value, scale] = formatScore(score).split(" / ");
  return (
    <span className="whitespace-nowrap tabular-nums">
      {value}
      {scale && <span className="text-pms-label font-normal text-muted-foreground">{` / ${scale}`}</span>}
    </span>
  );
}

/** The overall rating in the color of its level. The level is also said in words. */
export function RatingPill({ score }: { score: number | null }) {
  const tier = ratingTierOf(score);
  if (!tier) return <Score score={score} />;
  const [value, scale] = formatScore(score).split(" / ");
  return (
    <Badge variant="outline" className={`h-auto rounded-pms-tag ${REVIEW_TONE_INK_CLASS[tier.tone]} ${REVIEW_TONE_SURFACE_CLASS[tier.tone]}`}>
      <span className="text-pms-label tabular-nums">
        <span className="font-semibold">{value}</span>
        <span className="font-normal">{` / ${scale}`}</span>
        <span className="sr-only">{`, ${tier.label}`}</span>
      </span>
    </Badge>
  );
}
