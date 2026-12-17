import type { ReactNode } from "react";

import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";

interface WizardSectionProps {
  title: string;
  /** One line under the title. */
  note?: ReactNode;
  /** The place of the card among the cards of its step. */
  number?: number;
  /** A control at the end of the header, such as a search of the card. */
  action?: ReactNode;
  children: ReactNode;
}

/** A box of the review step: it shows a choice in gray. The box of Base UI takes no `disabled:` style. */
export const READ_ONLY_BOX_CLASS =
  "data-disabled:data-checked:border-muted-foreground data-disabled:data-checked:bg-muted-foreground dark:data-disabled:data-checked:bg-muted-foreground";

/*
 * A card of a wizard step: a titled group of fields. The border is on a box around the fieldset,
 * because a browser draws the legend of a bordered fieldset on its border line. The number and the
 * action stand outside the legend, so they do not join the name of the group.
 */
export function WizardSection({ title, note, number, action, children }: WizardSectionProps) {
  const inset = number ? "ps-11" : "";
  return (
    <div className="relative min-w-0 rounded-pms-card border border-border bg-card p-4 md:p-5">
      {number && (
        <span
          aria-hidden="true"
          className="absolute start-4 top-5 flex size-8 items-center justify-center rounded-full border border-border bg-muted text-pms-label tabular-nums md:start-5 md:top-6"
        >
          {number}
        </span>
      )}
      <FieldSet className="min-w-0 gap-4">
        {/* A legend takes no part in the gap of the fieldset: it has its own space below. */}
        <FieldLegend className={`text-pms-card-title font-semibold ${note ? "mb-2" : "mb-3"} ${inset} ${action ? "md:pe-72" : ""}`}>
          {title}
        </FieldLegend>
        {note && <FieldDescription className={`${inset} ${action ? "md:pe-72" : ""}`}>{note}</FieldDescription>}
        {action && <div className="min-w-0 md:absolute md:end-5 md:top-5 md:w-64">{action}</div>}
        {children}
      </FieldSet>
    </div>
  );
}
