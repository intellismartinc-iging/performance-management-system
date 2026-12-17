"use client";

import { FilteredTable } from "@/components/organisms/filtered-table";
import type { ReviewCycleOptionsDto } from "@pms/shared-types";

type Participant = ReviewCycleOptionsDto["employees"][number];

interface ParticipantSelectionProps {
  /** The employees that the API offers: active, in the company, with a GUID. */
  employees: readonly Participant[];
  selectedIds?: readonly string[];
  /** Left out on the review step: the table then only shows the reviewees. */
  onSelectionChange?: (ids: string[]) => void;
}

const FILTERS = [
  { id: "department", label: "Department", allLabel: "All Departments" },
  { id: "position", label: "Position", allLabel: "All Positions" },
] as const;

/** Who takes part in the cycle. A choice stays while HR searches, filters, or turns the page. */
export function ParticipantSelection({ employees, selectedIds = [], onSelectionChange }: ParticipantSelectionProps) {
  const filters = FILTERS.map((filter) => ({
    ...filter,
    options: [...new Set(employees.flatMap((employee) => employee[filter.id] ?? []))]
      .sort()
      .map((value) => ({ value, label: value })),
    matches: (employee: Participant, value: string) => employee[filter.id] === value,
  }));
  const selected = new Set(selectedIds);

  return (
    <FilteredTable
      // Its own caption: the table also keeps its search and filters apart by it.
      caption={onSelectionChange ? "Employees eligible for this review cycle" : "Selected reviewees of this review cycle"}
      rows={employees}
      getRowId={(employee) => employee.employeeId}
      searchText={(employee) => [employee.name, employee.department, employee.position ?? ""].join(" ")}
      filters={filters}
      // Always there, also at none: a line that came with the first tick would move the table.
      lead={
        onSelectionChange && (
          <p role="status" className="text-pms-label tabular-nums text-muted-foreground">
            {selected.size} selected
          </p>
        )
      }
      selection={
        onSelectionChange && {
          selectedIds: selected,
          onChange: (ids) => onSelectionChange([...ids].map(String)),
          getRowLabel: (employee) => employee.name,
        }
      }
      columns={[
        { id: "name", heading: "Employee", renderCell: (employee) => employee.name },
        { id: "department", heading: "Department", renderCell: (employee) => employee.department },
        { id: "position", heading: "Position", renderCell: (employee) => employee.position ?? "No position" },
        { id: "manager", heading: "Manager", renderCell: (employee) => employee.managerName ?? "Not set" },
      ]}
      emptyMessage={onSelectionChange ? "No eligible employees available." : "No reviewees selected."}
      noMatchMessage="No employees match your filters."
    />
  );
}
