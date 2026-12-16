import { ChartColumnIncreasingIcon, CircleAlertIcon, CircleCheckIcon, InfoIcon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ProgressCell } from "@/components/atoms/progress-cell";
import { REVIEW_TONE_INK_CLASS, REVIEW_TONE_SURFACE_CLASS } from "@/constants/review-tones";

const REQUIRED_RULE = "Complete all required questions before submitting.";

const TILES = {
  answered: { icon: CircleCheckIcon, word: "Answered", tone: "complete", mark: "fill-(--pms-review-complete-accent)" },
  unanswered: { icon: CircleAlertIcon, word: "Unanswered", tone: "active", mark: "fill-(--pms-review-active-accent)" },
} as const;

/** One count with its mark: the word says what the color says. */
function Tile({ kind, value }: { kind: keyof typeof TILES; value: number }) {
  const { icon: Icon, word, tone, mark }: { icon: LucideIcon } & (typeof TILES)[keyof typeof TILES] = TILES[kind];
  return (
    <li className={`grid min-w-0 justify-items-center gap-1 rounded-pms-control border p-3 text-center ${REVIEW_TONE_SURFACE_CLASS[tone]} ${REVIEW_TONE_INK_CLASS[tone]}`}>
      <Icon aria-hidden="true" className={`size-6 text-card ${mark}`} />
      <span className="text-pms-section-title tabular-nums">{value}</span>
      <span className="text-pms-label">{word}</span>
    </li>
  );
}

interface ReviewCompletionProps {
  answered: number;
  required: number;
  /** The assessment that is counted, for example "Self-Assessment". */
  title?: string;
  /** What holds the caller back now. It stands in place of the rule of the required questions. */
  note?: string | null;
  /** The actions of the review. Left out for a review that cannot be changed. */
  children?: ReactNode;
}

/** How much of the required work is done, next to the actions. */
export function ReviewCompletion({ answered, required, title, note, children }: ReviewCompletionProps) {
  const percent = required === 0 ? 100 : (answered / required) * 100;
  const words = note ?? (children ? REQUIRED_RULE : null);

  return (
    <aside aria-label="Review Progress" className="grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4 sm:p-6">
      <div className="grid gap-1">
        <h2 className="flex items-center gap-2 text-pms-card-title">
          <ChartColumnIncreasingIcon aria-hidden="true" className="size-5 shrink-0 text-primary" />
          Review Progress
        </h2>
        {title && <p className="text-pms-label font-semibold">{title}</p>}
      </div>
      <div className="grid">
        <p className="tabular-nums">
          <span className="text-pms-metric">{answered}</span>
          <span className="text-pms-card-title text-(color:--pms-subtitle)">{` / ${required}`}</span>
        </p>
        <p className="text-pms-table text-(color:--pms-subtitle)">Required questions answered</p>
      </div>
      {/* The design draws a thick bar: the table size of the primitive is too thin here. */}
      <div className="min-w-0 [&_[data-slot=progress-track]]:h-2">
        <ProgressCell value={percent} label="Required questions answered" />
      </div>
      <ul className="grid grid-cols-2 gap-3">
        <Tile kind="answered" value={answered} />
        <Tile kind="unanswered" value={required - answered} />
      </ul>
      {words && (
        <p className={`flex items-start gap-2 rounded-pms-control border p-3 text-pms-label ${REVIEW_TONE_SURFACE_CLASS.complete} ${REVIEW_TONE_INK_CLASS.complete}`}>
          <InfoIcon aria-hidden="true" className="mt-px size-4 shrink-0 fill-(--pms-review-complete-ink) text-card" />
          {words}
        </p>
      )}
      {children}
    </aside>
  );
}
