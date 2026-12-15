import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { initialsOf } from "@/components/molecules/person-cell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface Fact {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
}

/**
 * The facts in one row with dividers from 42rem of card, which the review column has at 1440 with the
 * sidebar open. Each fact is as wide as its content plus an equal share of what is left, and starts at
 * the left of that width, one padding after its divider. The row cancels the side padding of the card,
 * so the first fact lines up with the card content. Below that width, the employee stands over two columns.
 */
const ONE_ROW_CLASS =
  "@2xl:-mx-4 @2xl:flex @2xl:items-stretch @2xl:gap-0 @2xl:*:min-w-min @2xl:*:flex-auto @2xl:*:px-4 @2xl:*:not-first:border-s @2xl:*:not-first:border-border";

interface FactsCardProps {
  employee: { name: string; position: string | null };
  facts: readonly Fact[];
  /** Five facts or fewer stand in one row when the card is wide. Four stand in a grid of four. */
  isOneRow: boolean;
}

/** An employee with their initials, and the facts about the page: the card at the top of Review Details and of a result. */
export function FactsCard({ employee, facts, isOneRow }: FactsCardProps) {
  return (
    <div className="@container min-w-0 rounded-pms-card border border-border bg-card p-4">
      <dl className={`grid min-w-0 grid-cols-1 gap-4 @sm:grid-cols-2 ${isOneRow ? ONE_ROW_CLASS : "@xl:grid-cols-4"}`}>
        <div className="col-span-full flex min-w-0 items-center gap-2">
          <Avatar size="lg" aria-hidden="true">
            <AvatarFallback className="bg-(--pms-review-complete-surface) font-semibold text-(color:--pms-review-complete-ink)">
              {initialsOf(employee.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0">
            <dt className="text-pms-label font-normal text-(color:--pms-subtitle)">Employee</dt>
            <dd className="grid min-w-0 wrap-break-word">
              <span className="text-pms-table font-semibold">{employee.name}</span>
              {employee.position && <span className="text-pms-label font-normal text-(color:--pms-subtitle)">{employee.position}</span>}
            </dd>
          </div>
        </div>
        {facts.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex min-w-0 items-center gap-2">
            {Icon && (
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pms-control bg-(--pms-review-complete-surface) text-(color:--pms-review-complete-ink)">
                <Icon className="size-4" />
              </span>
            )}
            <div className="grid min-w-0 gap-0.5">
              <dt className="text-pms-label font-normal text-(color:--pms-subtitle)">{label}</dt>
              {/* A status reads as a pill here, as in the design. */}
              <dd className="text-pms-table font-semibold wrap-break-word *:data-[slot=badge]:rounded-full *:data-[slot=badge]:px-3">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
