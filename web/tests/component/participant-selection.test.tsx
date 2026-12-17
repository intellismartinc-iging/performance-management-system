import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ParticipantSelection } from "@/features/review-cycles/components/participant-selection";

const IGING = "284ddc9e-ebe4-468d-945f-fb18af72e622";
const MARIA = "00000000-0000-0000-0000-000000000022";
const RAMON = "00000000-0000-0000-0000-000000000023";
const ADMIN = "6293e9c7-6495-4555-85a9-1eccebc6d34c";

const EMPLOYEES = [
  { employeeId: IGING, name: "Iging DotTech", position: "Software Engineer", department: "Engineering", employeeCode: "EMP-001", managerId: MARIA, managerName: "Maria Santos" },
  { employeeId: MARIA, name: "Maria Santos", position: "Engineering Manager", department: "Engineering", employeeCode: "EMP-002", managerId: null, managerName: null },
  { employeeId: RAMON, name: "Ramon Reyes", position: "Human Resources Officer", department: "Human Resources", employeeCode: "EMP-003", managerId: null, managerName: null },
  { employeeId: ADMIN, name: "System Administrator", position: null, department: "Engineering", employeeCode: "EMP-004", managerId: null, managerName: null },
];

/** Twelve people: one page of ten, and two on the next. */
const MANY = Array.from({ length: 12 }, (_, index) => ({
  ...EMPLOYEES[0]!,
  employeeId: `00000000-0000-0000-0000-0000000001${String(index).padStart(2, "0")}`,
  name: `Person ${String(index).padStart(2, "0")}`,
}));
const idsOf = (employees: typeof MANY) => employees.map((employee) => employee.employeeId);

function renderStep(selectedIds: string[] = [], employees = EMPLOYEES) {
  const onSelectionChange = vi.fn();
  const view = render(<ParticipantSelection employees={employees} selectedIds={selectedIds} onSelectionChange={onSelectionChange} />);
  return { onSelectionChange, ...view };
}

const rowOf = (name: string) => within(screen.getByRole("checkbox", { name: `Select ${name}` }).closest("tr")!);
const searchBox = () => screen.getByRole("searchbox", { name: "Search" });

describe("ParticipantSelection", () => {
  it("holds no heading or sentence of its own: the card of the step has them", () => {
    renderStep();

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByText(/Select existing HRDotNet employees/)).toBeNull();
  });

  it("offers a search and the filters All Departments and All Positions", () => {
    renderStep();

    expect(searchBox()).toHaveAttribute("placeholder", "Search");
    expect(screen.getByRole("combobox", { name: "Department" }).textContent).toMatch(/^All Departments/);
    expect(screen.getByRole("combobox", { name: "Position" }).textContent).toMatch(/^All Positions/);
  });

  it("shows a checkbox, then Employee, Department, Position, and Manager, and no employee ID", () => {
    renderStep();

    const [first, ...headings] = screen.getAllByRole("columnheader");
    expect(within(first!).getByRole("checkbox", { name: "Select all rows" })).toBeTruthy();
    expect(headings.map((cell) => cell.textContent?.trim())).toEqual(["Employee", "Department", "Position", "Manager"]);
    expect(screen.queryByText("EMP-001")).toBeNull();
  });

  it("names the employee alone, and says when a position or a manager is missing", () => {
    renderStep();

    expect(rowOf("Iging DotTech").getAllByText("Software Engineer")).toHaveLength(1);
    expect(rowOf("Iging DotTech").getByText("Maria Santos")).toBeTruthy();
    expect(rowOf("System Administrator").getByText("No position")).toBeTruthy();
    expect(rowOf("System Administrator").getByText("Not set")).toBeTruthy();
  });

  it("keeps the pager in the card of the table, and offers 10, 20, and 50 rows a page", async () => {
    renderStep();

    const card = screen.getByRole("table").closest<HTMLElement>('[data-slot="card"]')!;
    expect(within(card).getByRole("navigation", { name: "Listing pagination" })).toBeTruthy();
    await userEvent.setup().click(within(card).getByRole("combobox", { name: /per page/i }));

    expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual(["10", "20", "50"]);
  });

  it("selects an employee by checkbox, and reports the ids kept so far", async () => {
    const { onSelectionChange } = renderStep([IGING]);

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Select Maria Santos" }));

    expect(onSelectionChange).toHaveBeenCalledWith([IGING, MARIA]);
  });

  it("unselects an employee", async () => {
    const { onSelectionChange } = renderStep([IGING, MARIA]);

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Select Iging DotTech" }));

    expect(onSelectionChange).toHaveBeenCalledWith([MARIA]);
  });

  it("selects the whole page with the box of the heading, and keeps the choices of other pages", async () => {
    const { onSelectionChange } = renderStep([MANY[11]!.employeeId], MANY);

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Select all rows" }));

    expect(onSelectionChange).toHaveBeenCalledWith(idsOf([MANY[11]!, ...MANY.slice(0, 10)]));
  });

  it("clears the page with the same box, and keeps the choices of other pages", async () => {
    const { onSelectionChange } = renderStep(idsOf(MANY), MANY);

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Select all rows" }));

    expect(onSelectionChange).toHaveBeenCalledWith(idsOf(MANY.slice(10)));
  });

  it("shows the chosen department alone in its box, with no filter name before it", async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole("combobox", { name: "Department" }));
    await user.click(await screen.findByRole("option", { name: "Engineering" }));

    expect(screen.getByRole("combobox", { name: "Department" }).textContent).toMatch(/^Engineering/);
    expect(screen.queryByRole("checkbox", { name: "Select Ramon Reyes" })).toBeNull();
  });

  it("says how many are selected, also when none is, so the table does not move on the first tick", () => {
    const { unmount } = renderStep();
    expect(screen.getByText("0 selected")).toHaveAttribute("role", "status");
    unmount();

    renderStep([IGING, MARIA]);
    expect(screen.getByText("2 selected")).toHaveAttribute("role", "status");
  });

  it("filters by the search text, and keeps the selection while it filters", async () => {
    renderStep([IGING]);

    await userEvent.setup().type(searchBox(), "ramon");

    expect(screen.queryByRole("checkbox", { name: "Select Iging DotTech" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Select Ramon Reyes" })).toBeTruthy();
    expect(screen.getByText("1 selected")).toBeTruthy();
  });

  it("clears the search and the filters with Clear Filters, which shows only while one is active", async () => {
    const user = userEvent.setup();
    renderStep();
    expect(screen.queryByRole("button", { name: "Clear Filters" })).toBeNull();

    await user.type(searchBox(), "ramon");
    await user.click(screen.getByRole("button", { name: "Clear Filters" }));

    expect(searchBox()).toHaveValue("");
    expect(screen.getByRole("checkbox", { name: "Select Iging DotTech" })).toBeTruthy();
  });

  it("keeps the search when HR comes back to the step, as other lists do", async () => {
    const { unmount } = renderStep();
    await userEvent.setup().type(searchBox(), "ramon");
    unmount();

    renderStep();

    expect(searchBox()).toHaveValue("ramon");
  });

  it("says no employee matches when the filters find none", async () => {
    renderStep();

    await userEvent.setup().type(searchBox(), "zzz");

    expect(screen.getByText("No employees match your filters.")).toBeTruthy();
  });

  it("says no employees are available when the company has none", () => {
    renderStep([], []);

    expect(screen.getByText("No eligible employees available.")).toBeTruthy();
  });
});
