import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import FilesLoading from "@/app/(workspace)/202-files/(list)/loading";
import EmployeesLoading from "@/app/(workspace)/employees/loading";
import MyTeamLoading from "@/app/(workspace)/my-team/loading";
import PipLoading from "@/app/(workspace)/pip/(list)/loading";
import { FILTER_ALL, FilterBar } from "@/components/molecules/filter-bar";
import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingToolbarSkeleton } from "@/components/molecules/listing-toolbar";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { EmployeeListSkeleton } from "@/features/employees/components/employee-list-skeleton";
import { EmployeeTable, EMPLOYEE_TABLE_LAYOUT } from "@/features/employees/components/employee-table";
import { EmployeeTeamListSkeleton } from "@/features/employees/components/employee-team-list-skeleton";
import { EmployeeTeamTable, TEAM_TABLE_LAYOUT } from "@/features/employees/components/employee-team-table";
import { FilesMasterlist, MASTERLIST_LAYOUT } from "@/features/employee-files/components/files-masterlist";
import { FilesSkeleton } from "@/features/employee-files/components/files-skeleton";
import { NoticeTable } from "@/features/employee-files/components/file-tables";
import { PlanList } from "@/features/pip/components/plan-list";
import { PipListSkeleton } from "@/features/pip/components/pip-list-skeleton";
import { StaffPlanList } from "@/features/pip/components/staff-plan-list";
import { WorkspaceRoleProvider } from "@/hooks/use-workspace-role";
import type { WorkspaceRole } from "@/types/role";
import { RECORD } from "../utils/employee-fixtures";

const asRole = (role: WorkspaceRole, node: ReactNode) => <WorkspaceRoleProvider value={role}>{node}</WorkspaceRoleProvider>;
const headings = (root: HTMLElement) => within(root).getAllByRole("columnheader", { hidden: true }).map((cell) => cell.textContent?.trim());
const realHeadings = (node: ReactNode) => {
  const real = render(node);
  const found = headings(real.container);
  real.unmount();
  return found;
};
const filterWords = (root: HTMLElement) => Array.from(root.querySelectorAll('[data-slot="skeleton-filter"]')).map((box) => box.textContent);
const bodyRows = (root: HTMLElement) => root.querySelectorAll("tbody tr");
const MEMBER = { ...RECORD, assignmentStatus: "applied" as const };

describe("ListingToolbarSkeleton", () => {
  it("keeps the fixed 12rem bars when it is given no labels, and aligns to the start as the real toolbar does", () => {
    const { container } = render(<ListingToolbarSkeleton filters={2} />);

    expect(container.querySelectorAll('[class~="sm:w-48"]')).toHaveLength(2);
    expect(container.firstElementChild).toHaveClass("items-start");
    expect(container.firstElementChild).not.toHaveClass("items-center");
  });

  // The real boxes grow with their words (sm:w-auto sm:min-w-48), so the bars follow the same words.
  it("draws one box per label, with the width classes of the real filter box and the label as invisible text", () => {
    render(
      <FilterBar
        searchLabel="Search"
        searchValue=""
        onSearchChange={() => {}}
        filters={[{ id: "status", label: "Status", allLabel: "All Employment Statuses", value: FILTER_ALL, options: [], onChange: () => {} }]}
      />,
    );
    const realBox = screen.getByRole("combobox", { name: "Status" }).parentElement!;
    const { container } = render(<ListingToolbarSkeleton labels={["All Employment Statuses", "All Statuses"]} />);

    const boxes = Array.from(container.querySelectorAll('[data-slot="skeleton-filter"]'));
    expect(boxes).toHaveLength(2);
    for (const box of boxes) {
      for (const name of ["w-full", "min-w-0", "sm:w-auto", "sm:min-w-48"]) expect(realBox).toHaveClass(name);
      expect(box).toHaveClass("w-full", "min-w-0", "sm:w-auto", "sm:min-w-48");
    }
    expect(within(boxes[0] as HTMLElement).getByText("All Employment Statuses")).toHaveClass("invisible", "whitespace-nowrap", "text-sm");
    expect(container.querySelectorAll('[class~="sm:w-48"]')).toHaveLength(0);
  });
});

describe("DataTableSkeleton with a person column", () => {
  it("draws an avatar circle and a bar in the first cell of each row, and a plain bar in the others", () => {
    const { container } = render(<DataTableSkeleton headings={["Name", "Role"]} rows={2} personColumn />);

    for (const row of Array.from(container.querySelectorAll("tbody tr"))) {
      const [first, second] = Array.from(row.querySelectorAll("td"));
      expect(first!.querySelector(".size-8.rounded-full")).not.toBeNull();
      expect(second!.querySelector(".rounded-full")).toBeNull();
    }
  });

  it("draws no circle without it", () => {
    const { container } = render(<DataTableSkeleton headings={["Name"]} rows={1} />);

    expect(container.querySelector(".rounded-full")).toBeNull();
  });
});

describe("the Employees skeleton", () => {
  it("has the headings and the box classes of the real table, and the rows of one page", () => {
    const real = realHeadings(<EmployeeTable employees={[RECORD]} viewHref={() => ""} />);

    const { container } = render(asRole("hr", <EmployeeListSkeleton />));

    expect(headings(container)).toEqual(real);
    expect(container.querySelector(`[class="${EMPLOYEE_TABLE_LAYOUT}"]`)).not.toBeNull();
    expect(bodyRows(container)).toHaveLength(10);
    expect(container.querySelector("tbody .size-8.rounded-full")).not.toBeNull();
    expect(container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
  });

  it("holds the four filters of HR, and the two that a manager has", () => {
    const hr = render(asRole("hr", <EmployeeListSkeleton />));
    expect(filterWords(hr.container)).toEqual(["All Departments", "All Positions", "All Employment Statuses", "All Statuses"]);
    hr.unmount();

    const manager = render(asRole("manager", <EmployeeListSkeleton />));
    expect(filterWords(manager.container)).toEqual(["All Employment Statuses", "All Statuses"]);
  });

  // The person who chose 20 rows gets a skeleton of 20: the pager does not jump down when the list arrives.
  it("draws the rows per page that the person chose, and ten for a value that no list offers", () => {
    document.cookie = "pms-page-size=20";
    const chosen = render(asRole("hr", <EmployeeListSkeleton />));
    expect(bodyRows(chosen.container)).toHaveLength(20);
    chosen.unmount();

    document.cookie = "pms-page-size=7";
    expect(bodyRows(render(asRole("hr", <EmployeeListSkeleton />)).container)).toHaveLength(10);
    document.cookie = "pms-page-size=; max-age=0";
  });

  it("is a status region with the delayed fade, and the box of the real listing", () => {
    render(asRole("hr", <EmployeeListSkeleton />));

    expect(screen.getByRole("status")).toHaveClass("skeleton-reveal", "grid", "min-w-0", "gap-5");
  });
});

describe("the My Team skeleton", () => {
  it("has the headings and the box classes of the real table, three filters, and a person column", () => {
    const real = realHeadings(<EmployeeTeamTable employees={[MEMBER]} />);

    const { container } = render(asRole("manager", <EmployeeTeamListSkeleton />));

    expect(headings(container)).toEqual(real);
    expect(container.querySelector(`[class="${TEAM_TABLE_LAYOUT}"]`)).not.toBeNull();
    expect(filterWords(container)).toEqual(["All Departments", "All Positions", "All Assignment Statuses"]);
    expect(bodyRows(container)).toHaveLength(10);
    expect(container.querySelector("tbody .size-8.rounded-full")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveClass("gap-5");
  });
});

describe("the 202 Files skeleton", () => {
  it("shows HR and a manager the masterlist: a search with no filter, the eight headings, the sort button, and the box of the real list", () => {
    const real = realHeadings(<FilesMasterlist rows={[]} />);

    const { container } = render(asRole("hr", <FilesSkeleton />));

    expect(headings(container)).toEqual(real);
    expect(container.querySelector(`[data-slot="files-masterlist"][class="${MASTERLIST_LAYOUT}"]`)).not.toBeNull();
    expect(container.querySelectorAll('[data-slot="skeleton-filter"], [class~="sm:w-48"]')).toHaveLength(0);
    expect(bodyRows(container)).toHaveLength(10);
    expect(container.querySelector("tbody .size-8.rounded-full")).not.toBeNull();
    expect(container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
    expect(screen.getByRole("status")).toHaveClass("gap-4");
  });

  it("shows an employee My Notices: the heading, the four headings, five rows, no search and no pager", () => {
    const real = realHeadings(<NoticeTable caption="My notices to explain" rows={[]} />);

    const { container } = render(asRole("employee", <FilesSkeleton />));

    expect(screen.getByText("My Notices").tagName).toBe("H2");
    expect(headings(container)).toEqual(real);
    expect(bodyRows(container)).toHaveLength(5);
    expect(container.querySelector('[data-slot="skeleton-pager"]')).toBeNull();
    expect(container.querySelector("[data-slot=files-masterlist]")).toBeNull();
  });
});

describe("the PIP skeleton", () => {
  it("shows staff a search with one filter, the six headings at the height of a sort button, and a pager, with no counts", () => {
    const real = realHeadings(<StaffPlanList plans={[]} names={new Map()} />);

    const { container } = render(asRole("hr", <PipListSkeleton />));

    expect(headings(container)).toEqual(real);
    expect(container.querySelector('[data-slot="skeleton-metrics"]')).toBeNull();
    expect(filterWords(container)).toEqual(["All Plans"]);
    expect(container.querySelector('[class*="[&_thead_th]:h-11.25"]')).not.toBeNull();
    expect(container.querySelector("table")).toHaveClass("sm:[&_td]:px-3");
    expect(bodyRows(container)).toHaveLength(10);
    expect(container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
    expect(screen.getByRole("status")).not.toHaveClass("gap-pms-section");
  });

  it("gives a manager the same shape", () => {
    const { container } = render(asRole("manager", <PipListSkeleton />));

    expect(filterWords(container)).toEqual(["All Plans"]);
    expect(headings(container)).toHaveLength(6);
  });

  it("shows an employee My Plans: the heading, the Open and Closed tabs, the four headings, and no pager", () => {
    const real = realHeadings(<PlanList plans={[]} />);

    const { container } = render(asRole("employee", <PipListSkeleton />));

    expect(screen.getByText("My Plans").tagName).toBe("H2");
    expect(Array.from(container.querySelectorAll('[data-slot="skeleton-tab"]')).map((tab) => tab.textContent)).toEqual(["Open", "Closed"]);
    expect(headings(container)).toEqual(real);
    expect(container.querySelector('[data-slot="skeleton-metrics"]')).toBeNull();
    expect(container.querySelector('[data-slot="skeleton-pager"]')).toBeNull();
  });
});

describe("HeaderActionSkeleton", () => {
  it("holds the place of a button for the roles that have it, and nothing for the others", () => {
    const hr = render(asRole("hr", <HeaderActionSkeleton roles={["hr"]} width="w-41" />));
    expect(hr.container.querySelector('[data-slot="skeleton-action"]')).toHaveClass("h-pms-touch");
    hr.unmount();

    expect(render(asRole("manager", <HeaderActionSkeleton roles={["hr"]} width="w-41" />)).container.firstChild).toBeNull();
    expect(render(<HeaderActionSkeleton roles={["hr"]} width="w-41" />).container.firstChild).toBeNull();
  });
});

// Each route shows the real heading and its line at once, then the skeleton of its list, so a client navigation shows one shape (the same as the Suspense fallback of the page).
describe.each([
  ["Employees", EmployeesLoading, "hr", "Employee records of the company.", 1],
  ["Employees", EmployeesLoading, "manager", "Employee records of the company.", 0],
  ["My Team", MyTeamLoading, "manager", "Employees who report to you.", 0],
  ["202 Files", FilesLoading, "hr", "Confidential employee documentation, journals, and NTE records.", 0],
  ["Performance Improvement Plan", PipLoading, "manager", "Weekly improvement goals, progress and assessments.", 1],
  ["Performance Improvement Plan", PipLoading, "employee", "Weekly improvement goals, progress and assessments.", 0],
] as const)("the loading route of %s", (title, Loading, role, description, actions) => {
  it(`shows the real heading and line, the skeleton of its list, and ${actions} action place for a ${role}`, () => {
    const { container } = render(asRole(role, <Loading />));

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeTruthy();
    expect(screen.getByText(description)).toBeTruthy();
    expect(container.querySelectorAll('[role="status"].skeleton-reveal').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll('[data-slot="skeleton-action"]')).toHaveLength(actions);
  });
});
