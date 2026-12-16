import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DashboardBoard } from "@/features/dashboard/components/dashboard-board";
import { DashboardBoardSkeleton, DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { WorkspaceRoleProvider } from "@/hooks/use-workspace-role";
import { emptyDashboard, fullDashboard } from "../helpers/dashboard";

const words = (container: HTMLElement) => [...container.querySelectorAll("h2, [data-slot=skeleton-term], dt")].map((node) => node.textContent);

describe.each(["hr", "manager", "employee"] as const)("the %s dashboard skeleton", (role) => {
  it("writes the same titles and card labels as the board", () => {
    const board = words(render(<DashboardBoard dashboard={emptyDashboard(role)} today="2026-12-10" />).container);
    const skeleton = words(
      render(
        <WorkspaceRoleProvider value={role}>
          <DashboardBoardSkeleton />
        </WorkspaceRoleProvider>,
      ).container,
    );

    expect(skeleton.sort()).toEqual(board.sort());
  });
});

describe("the dashboard skeleton", () => {
  it("is a busy region with the page title and no loading text", () => {
    const { container } = render(<DashboardSkeleton />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
    expect(container).not.toHaveTextContent("Loading...");
  });

  it("holds the boxes of the real rows, so nothing moves when the data arrives", () => {
    const real = render(<DashboardBoard dashboard={fullDashboard("employee")} today="2026-12-10" />).container;
    const rowClass = [...real.querySelectorAll("li")].at(-1)!.className;
    const skeleton = render(<DashboardSkeleton />).container;
    const rows = [...skeleton.querySelectorAll('[data-slot="work-list"] > ul > li')];

    expect(rows).toHaveLength(6);
    for (const row of rows) expect(row.className).toBe(rowClass);
    // The goal headline is two lines: the share and the word under it.
    expect(skeleton.querySelectorAll('[data-slot="skeleton-headline"] > *')).toHaveLength(2);
  });

  // A browser closes a paragraph before a block, so the server and client trees would differ.
  it("puts no block inside a paragraph", () => {
    const { container } = render(<DashboardSkeleton />);

    expect(container.querySelectorAll("p div")).toHaveLength(0);
  });

  it.each([
    ["with three rows", fullDashboard("hr")],
    ["with none", emptyDashboard("hr")],
  ])("reserves the room of three rows in both lists, %s, as the skeleton does", (_name, dashboard) => {
    const real = render(<DashboardBoard dashboard={dashboard} today="2026-12-10" />).container;
    const skeleton = render(<DashboardSkeleton />).container;

    expect(real.querySelectorAll('[data-slot="work-list"].min-h-64')).toHaveLength(2);
    expect(skeleton.querySelectorAll('[data-slot="work-list"].min-h-64')).toHaveLength(2);
  });
});
