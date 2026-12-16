import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DashboardBoard } from "@/features/dashboard/components/dashboard-board";
import { emptyDashboard, fullDashboard } from "../helpers/dashboard";

const TODAY = "2026-12-10";
const panel = (name: string) => screen.getByRole("region", { name });
const draw = (dashboard: ReturnType<typeof fullDashboard>) => render(<DashboardBoard dashboard={dashboard} today={TODAY} />);

const TITLES = {
  hr: ["Goal Accomplishment Status", "Review Status", "Review Completion by Department", "Next Actions", "Upcoming Deadlines"],
  manager: ["Team Goal Accomplishment Status", "Team Review Status", "PIP Overview", "Next Actions", "Upcoming Deadlines"],
  employee: ["My Goal Accomplishment Status", "My Review Status", "My Overall Progress", "Next Actions", "Upcoming Deadlines"],
};
const CARDS = {
  hr: ["Total Active Assessments", "Pending Assessments", "Overdue Assessments", "Completed Assessments"],
  manager: ["Total Assigned Assessments", "Pending Assessments", "Awaiting KPI Verification", "Overdue Assessments & Verifications"],
  employee: ["Total Assigned Goals", "Pending Goals", "Pending Assessments", "Overdue Assessments"],
};

describe.each(["hr", "manager", "employee"] as const)("the %s dashboard", (view) => {
  it.each([
    ["with work", fullDashboard(view)],
    ["with nothing", emptyDashboard(view)],
  ])("keeps every card and panel on screen %s", (_name, dashboard) => {
    draw(dashboard);

    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(CARDS[view]);
    expect(screen.getAllByRole("region").map((region) => within(region).getByRole("heading").textContent)).toEqual(TITLES[view]);
  });
});

describe("an empty dashboard", () => {
  it("says in each box why it is empty, and draws no chart or percentage", () => {
    const { container } = draw(emptyDashboard("hr"));

    expect(screen.getByText("No goal reports in this period.")).toBeInTheDocument();
    expect(screen.getByText("No assessments in this period.")).toBeInTheDocument();
    expect(screen.getByText("No departments yet.")).toBeInTheDocument();
    expect(screen.getByText("You have no actions right now.")).toBeInTheDocument();
    expect(screen.getByText("No upcoming deadlines.")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="chart"]')).toBeNull();
    expect(container).not.toHaveTextContent("%");
  });

  it("keeps the rows whose names are known", () => {
    draw(emptyDashboard("manager"));
    expect(within(panel("PIP Overview")).getAllByRole("listitem")).toHaveLength(6);
    expect(within(panel("PIP Overview")).getAllByText("No plans")).toHaveLength(6);
  });

  it("lists the three parts of the own progress", () => {
    draw(emptyDashboard("employee"));
    const rows = within(panel("My Overall Progress")).getAllByRole("listitem");

    // The progress bar of the library adds a character of its own for screen readers.
    expect(rows.map((row) => row.textContent?.replace(/x$/, ""))).toEqual([
      "Goal AccomplishmentNo assignments",
      "Self-AssessmentNo assignments",
      "Behavioral-AssessmentNo assignments",
    ]);
  });
});

describe("a dashboard with work", () => {
  it("heads the goal chart with the verified share", () => {
    draw(fullDashboard("hr"));

    expect(panel("Goal Accomplishment Status")).toHaveTextContent("50%completed");
    expect(panel("Goal Accomplishment Status")).toHaveTextContent("3 Verifiedof 6 total");
  });

  it("shows the Overdue slice to a manager and an employee, and not to HR", () => {
    draw(fullDashboard("hr"));
    expect(within(panel("Review Status")).queryByText("Overdue")).toBeNull();
  });

  it("keeps an Overdue of zero in the employee legend", () => {
    draw(fullDashboard("employee"));
    expect(within(panel("My Review Status")).getByText("Overdue")).toBeInTheDocument();
  });

  it("shows a department with and without assignments", () => {
    draw(fullDashboard("hr"));
    const rows = within(panel("Review Completion by Department")).getAllByRole("listitem");

    expect(rows[0]).toHaveTextContent("Design6 of 967%");
    expect(rows[1]).toHaveTextContent("Human ResourcesNo assignments");
  });

  it("links each action to a page the work can be done on", () => {
    draw(fullDashboard("manager"));
    const rows = within(panel("Next Actions")).getAllByRole("listitem");

    expect(rows[0]).toHaveTextContent("Verify Goal AccomplishmentsMaria Cruz · EMP-0012 · 3 submitted goalsDue December 11, 2026");
    expect(within(rows[0]).getByRole("link", { name: /Continue/ })).toHaveAttribute("href", "/goals/00000000-0000-0000-0000-000000000001");
    expect(within(rows[1]).getByRole("link", { name: /View Cycle/ })).toHaveAttribute("href", "/reviews?cycleId=00000000-0000-0000-0000-000000000009");
    expect(within(rows[2]).getByRole("link", { name: /Continue/ })).toHaveAttribute("href", "/review-cycles/00000000-0000-0000-0000-000000000003/edit");
    expect(rows[2]).toHaveTextContent("No due date");
  });

  it("says how far each deadline is, in Manila days", () => {
    draw(fullDashboard("manager"));
    const rows = within(panel("Upcoming Deadlines")).getAllByRole("listitem");

    expect(rows.map((row) => within(row).getByText(/^(Today|Tomorrow|In \d+ days)$/).textContent)).toEqual(["Today", "Tomorrow", "In 8 days"]);
    expect(rows[2]).toHaveTextContent("Goal Accomplishment Verification DeadlineQ1 ReviewDue December 18, 2026");
  });

  it("keeps the cards still: they light up under the pointer and lead nowhere", () => {
    draw(fullDashboard("employee"));

    for (const term of screen.getAllByRole("term")) {
      expect(term.closest("a")).toBeNull();
      expect(term.closest('[data-slot="card"]')).toHaveClass("hover:ring-primary");
      expect(term.closest('[data-slot="card"]')?.className).not.toContain("translate-y");
    }
  });

  it("gives the height that is left to the charts, and sizes the lists by their three rows", () => {
    const { container } = draw(fullDashboard("hr"));
    const [cards, charts, lists] = [...container.firstElementChild!.children];

    expect(container.firstElementChild).toHaveClass("flex", "flex-1", "flex-col");
    expect(cards).not.toHaveClass("grow");
    expect(charts).toHaveClass("grow");
    expect(lists).not.toHaveClass("grow");
  });

  // A rounded row bends its line at both ends and reads as a card. Each row draws its own straight line.
  it.each(["Next Actions", "Upcoming Deadlines"])("separates the rows of %s with straight lines, the last one too", (name) => {
    draw(fullDashboard("hr"));
    const rows = within(panel(name)).getAllByRole("listitem");

    for (const row of rows) {
      expect(row).toHaveClass("border-b", "border-border");
      expect(row.className).not.toContain("rounded");
    }
    expect(rows[0]!.parentElement!.className).not.toContain("divide-");
  });

  it("draws each distance as a blue pill", () => {
    draw(fullDashboard("manager"));

    expect(within(panel("Upcoming Deadlines")).getByText("Tomorrow")).toHaveClass("bg-(--pms-review-complete-surface)");
  });

  it("shows a department whose name is also a word of the language", () => {
    draw({ ...fullDashboard("hr"), progress: [{ key: "constructor", done: 1, total: 2 }] });

    expect(within(panel("Review Completion by Department")).getByRole("listitem")).toHaveTextContent("constructor1 of 250%");
  });
});
