import type { ReactNode } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { Checkbox } from "@/components/ui/checkbox";

interface StageCardProps {
  title: string;
  /** One line under the title. */
  note: string;
  /** The place among the stages that run. An optional stage that is off has none. */
  number?: number;
  /** Set for a stage that HR may leave out: a box in place of "Required". */
  optional?: { label: string; isIncluded: boolean; onChange: (isIncluded: boolean) => void };
  /** The card only shows: no box, and no "Required". */
  isReadOnly?: boolean;
  children?: ReactNode;
}

/** One assessment stage of step 4. */
export function StageCard({ title, note, number, optional, isReadOnly, children }: StageCardProps) {
  return (
    <section
      aria-label={title}
      className={`grid min-w-0 gap-4 rounded-pms-card border bg-card p-4 md:p-5 ${optional?.isIncluded ? "border-primary" : "border-border"}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        {/* The box stays with no number, so the titles of all cards stand in one line. */}
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-pms-label tabular-nums">
          {number !== undefined && (
            <span data-slot="stage-number">
              <span className="sr-only">Stage </span>
              {number}
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-pms-card-title font-semibold">{title}</h4>
          <p className="text-pms-body text-muted-foreground">{note}</p>
        </div>
        {!isReadOnly && (optional ? (
          <label className="flex min-h-pms-touch min-w-pms-touch shrink-0 items-center justify-end">
            <span className="sr-only">{optional.label}</span>
            <Checkbox checked={optional.isIncluded} onCheckedChange={(checked) => optional.onChange(checked === true)} />
          </label>
        ) : (
          <StatusBadge label="Required" tone="complete" />
        ))}
      </div>
      {children}
    </section>
  );
}
