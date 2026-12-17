import type { TableFilter } from "@/components/organisms/filtered-table";

interface Placed {
  department: string | null;
  position: string | null;
}

const options = (values: readonly (string | null)[]) =>
  [...new Set(values.flatMap((value) => value ?? []))].sort().map((value) => ({ value, label: value }));

/** The Department and Position filters of the tables of one cycle, over the rows that they list. */
export function peopleFilters<Row>(rows: readonly Row[], of: (row: Row) => Placed): TableFilter<Row>[] {
  return [
    {
      id: "department",
      label: "Department",
      allLabel: "All Departments",
      options: options(rows.map((row) => of(row).department)),
      matches: (row, value) => of(row).department === value,
    },
    {
      id: "position",
      label: "Position",
      allLabel: "All Positions",
      options: options(rows.map((row) => of(row).position)),
      matches: (row, value) => of(row).position === value,
    },
  ];
}
