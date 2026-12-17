"use client";

import type { StageVisibility } from "@pms/shared-types";

import { Checkbox } from "@/components/ui/checkbox";
import { ASSESSMENT_LABELS } from "@/constants/domain-labels";
import { READ_ONLY_BOX_CLASS } from "@/features/review-cycles/components/wizard-section";

const COLUMNS = [
  { label: "Employee", field: "employeeVisible" },
  { label: "Manager", field: "managerVisible" },
  { label: "HR Manager", field: null },
] as const;

type ReaderField = NonNullable<(typeof COLUMNS)[number]["field"]>;

interface VisibilityMatrixProps {
  rows: readonly StageVisibility[];
  onChange?: (choice: StageVisibility, field: ReaderField, checked: boolean) => void;
}

export function VisibilityMatrix({ rows, onChange }: VisibilityMatrixProps) {
  // On the narrowest phones the words do not fit: the matrix scrolls, and no word is cut.
  return (
    <div role="region" aria-label="Visibility and permissions matrix" tabIndex={0} className="min-w-0 overflow-x-auto rounded-pms-card border border-border">
      <table className="w-full border-separate border-spacing-0 text-pms-label sm:text-pms-table">
        <caption className="sr-only">Visibility &amp; Permissions Matrix</caption>
        <thead className="text-(color:--pms-table-header-text)">
          <tr>
            <th scope="col" className="rounded-ss-pms-card bg-(--pms-table-header) px-1.5 py-2 text-start sm:w-2/5 sm:px-4">Assessment</th>
            {COLUMNS.map(({ label }) => (
              <th key={label} scope="col" className="bg-(--pms-table-header) px-0.5 py-2 text-center last:rounded-se-pms-card sm:w-1/5">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((choice) => {
            const assessment = ASSESSMENT_LABELS[choice.perspective];
            return (
              <tr key={choice.perspective}>
                <th scope="row" className="border-t border-border px-1.5 py-2 text-start font-medium sm:px-4">
                  {assessment}
                </th>
                {COLUMNS.map(({ label, field }) => {
                  const isDisabled = !field || !onChange;
                  return (
                    <td key={label} className="border-t border-border">
                      <label className="flex min-h-pms-touch items-center justify-center">
                        <Checkbox
                          aria-label={`${label}, ${assessment}`}
                          checked={field ? choice[field] : true}
                          disabled={isDisabled}
                          className={isDisabled ? READ_ONLY_BOX_CLASS : undefined}
                          onCheckedChange={(checked) => {
                            if (field) onChange?.(choice, field, checked === true);
                          }}
                        />
                      </label>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
