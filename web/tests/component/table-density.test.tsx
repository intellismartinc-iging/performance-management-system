import type { ReviewCycleListRowDto } from "@pms/shared-types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DataTable } from "@/components/organisms/data-table";
import { CycleRegisterSkeleton } from "@/features/review-cycles/components/cycle-skeletons";
import { ReviewCyclesTable } from "@/features/review-cycles/components/review-cycles-table";

// Narrower cells, and headings that may take two lines, from the small breakpoint up: a phone
// stacks the cells and keeps their usual sides.
const COMPACT = ["sm:[&_td]:px-3", "sm:[&_th]:px-3", "sm:[&_thead_button]:whitespace-normal", "sm:[&_thead_th]:whitespace-normal"];
const columns = [{ id: "name", heading: "Name", renderCell: (row: { name: string }) => row.name }] as const;
const table = (density?: "compact") =>
  render(<DataTable caption="Things" rows={[{ name: "One" }]} getRowId={(row) => row.name} emptyMessage="" columns={columns} density={density} />);

const CYCLE: ReviewCycleListRowDto = {
  cycleId: "00000000-0000-0000-0000-000000000141",
  name: "CY2026-Q4",
  reviewType: "standard",
  state: "active",
  evaluationStart: "2026-11-04",
  evaluationEnd: "2026-12-31",
  deadline: null,
  participantCount: 3,
  assignmentCount: 9,
  submittedCount: 2,
  completedCount: 1,
  releasedAt: null,
};

describe("a table with many columns", () => {
  it("takes narrower cells only when it asks for them", () => {
    const { unmount } = table();
    for (const name of COMPACT) expect(screen.getByRole("table")).not.toHaveClass(name);
    unmount();

    table("compact");
    for (const name of COMPACT) expect(screen.getByRole("table")).toHaveClass(name);
  });

  it("is how the register of cycles stands, with its type and period free to wrap", () => {
    render(<ReviewCyclesTable rows={[CYCLE]} />);

    for (const name of COMPACT) expect(screen.getByRole("table")).toHaveClass(name);
    expect(screen.getByText("Standard Performance Review")).toHaveClass("whitespace-normal");
    expect(screen.getByText("Nov 4 - Dec 31, 2026")).toHaveClass("whitespace-normal");
  });

  it("is as narrow while the register loads", () => {
    const { container } = render(<CycleRegisterSkeleton />);

    for (const name of COMPACT) expect(container.querySelector("table")).toHaveClass(name);
  });
});
