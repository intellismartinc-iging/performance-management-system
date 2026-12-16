import type { NteEmployeeSummaryDto } from "@pms/shared-types";
import { BriefcaseBusinessIcon, CalendarIcon } from "lucide-react";

import { initialsOf } from "@/components/molecules/person-cell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { nameOf } from "@/features/employee-files/services/employee-names";

/** The boxes of the card, shared with its loading state so that the two never drift apart. */
export const SUMMARY_CARD_CLASS = "@container min-w-0 rounded-pms-card border border-border bg-card p-4";
export const SUMMARY_GRID_CLASS =
  "grid min-w-0 grid-cols-1 gap-4 @sm:grid-cols-2 @2xl:grid-cols-4 @2xl:gap-0 @2xl:*:not-first:border-s @2xl:*:not-first:border-border @2xl:*:not-first:ps-4";
export const SUMMARY_FACT_CLASS = "flex min-w-0 items-center gap-3 py-2";

const TILE = "bg-(--pms-review-complete-surface) text-(color:--pms-review-complete-ink)";

/** Who the file is about: four facts in equal columns, with dividers from 42rem of card. */
export function EmployeeFileSummary({ person }: { person: NteEmployeeSummaryDto }) {
  const facts = [
    { label: "Employee", value: nameOf(person), icon: null },
    { label: "Department", value: person.department, icon: BriefcaseBusinessIcon },
    { label: "Position", value: person.position ?? "Not set", icon: BriefcaseBusinessIcon },
    { label: "Assigned Manager", value: person.managerName ?? "Not set", icon: CalendarIcon },
  ];
  return (
    <section aria-label="Employee" className={SUMMARY_CARD_CLASS}>
      <dl className={SUMMARY_GRID_CLASS}>
        {facts.map(({ label, value, icon: Icon }) => (
          <div key={label} className={SUMMARY_FACT_CLASS}>
            {Icon ? (
              <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-pms-control ${TILE}`}>
                <Icon className="size-4" />
              </span>
            ) : (
              <Avatar size="lg" aria-hidden="true">
                <AvatarFallback className={`font-semibold ${TILE}`}>{initialsOf(value)}</AvatarFallback>
              </Avatar>
            )}
            <div className="grid min-w-0 gap-0.5">
              <dt className="text-pms-label font-normal text-(color:--pms-subtitle)">{label}</dt>
              <dd className="text-pms-table font-semibold wrap-break-word">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
