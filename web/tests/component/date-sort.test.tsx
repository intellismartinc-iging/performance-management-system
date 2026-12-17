import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReviewCycleListRowDto, ReviewListQueryDto, ReviewListRowDto } from "@pms/shared-types";

import { ReviewCyclesTable } from "@/features/review-cycles/components/review-cycles-table";
import { ReviewList } from "@/features/review-cycles/components/review-list";
import { parseReviewListParams, toReviewSearch } from "@/features/review-cycles/services/review-list-params";
import { BehavioralTemplateList } from "@/features/review-templates/components/behavioral-template-list";
import { GoalTemplateListing } from "@/features/review-templates/components/goal-template-listing";
import {
  buildGoalTemplateHref,
  DEFAULT_GOAL_TEMPLATE_PARAMS,
  parseGoalTemplateParams,
  selectGoalTemplates,
  type GoalTemplateListParams,
} from "@/features/review-templates/services/goal-template-selection";
import { sortByDate } from "@/utils/sort-by-date";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
beforeEach(() => replace.mockReset());

const sortButtons = () => within(screen.getAllByRole("rowgroup")[0]!).queryAllByRole("button");
const header = (name: string) => screen.getByRole("columnheader", { name });

describe("sortByDate", () => {
  const rows = [{ id: "none", at: null }, { id: "late", at: "2026-12-02" }, { id: "early", at: "2026-01-01" }, { id: "same", at: "2026-01-01" }];
  const ids = (direction: "asc" | "desc") => sortByDate(rows, (row) => row.at, direction).map((row) => row.id);

  it("orders both ways, keeps the order of equal dates, and puts no date at the end", () => {
    expect(ids("asc")).toEqual(["early", "same", "late", "none"]);
    expect(ids("desc")).toEqual(["late", "early", "same", "none"]);
    expect(rows[0]!.id).toBe("none");
  });
});

const REVIEW: ReviewListRowDto = {
  assignmentId: "17d1d193-0fc3-41e1-a13f-a45217488d5d",
  cycleId: "00000000-0000-0000-0000-000000000141",
  cycleName: "CY2026-Q4",
  cycleState: "active",
  subjectName: "Ana Reyes",
  subjectPosition: null,
  subjectDepartment: null,
  isAssignedToCaller: false,
  evaluationType: "both",
  evaluatorName: "Maria Santos",
  perspective: "manager",
  state: "in_progress",
  deadline: null,
  isOverdue: false,
};

function renderReviews(params: Partial<ReviewListQueryDto> = {}) {
  render(
    <ReviewList
      page={{ items: [REVIEW], page: 1, pageSize: 10, totalItems: 30, cycles: [], departments: [] }}
      params={{ page: 1, pageSize: 10, ...params }}
      isAdmin
      isManager={false}
    />,
  );
}

describe("the due date of the reviews", () => {
  it("starts earliest first, as the API orders, and only this column sorts", () => {
    renderReviews();

    expect(header("Due Date")).toHaveAttribute("aria-sort", "ascending");
    expect(sortButtons()).toHaveLength(1);
  });

  // The ghost variant hovers gray, which does not blend with the blue tint of the header (user, 2026-12-09).
  it("hovers with the tint of the header, and keeps the header text color", () => {
    renderReviews();

    const button = screen.getByRole("button", { name: "Due Date" });
    expect(button).toHaveClass(
      "hover:bg-(--pms-table-header-hover)",
      "dark:hover:bg-(--pms-table-header-hover)",
      "hover:text-(color:--pms-table-header-text)",
    );
    expect(button).not.toHaveClass("hover:bg-muted");
    expect(button).not.toHaveClass("dark:hover:bg-muted/50");
    expect(button).not.toHaveClass("hover:text-foreground");
  });

  it.each([
    [{ page: 2 }, "/reviews?dueOrder=desc"],
    [{ dueOrder: "desc" as const }, "/reviews"],
  ])("turns the order around from %o, and goes back to page 1", async (params, href) => {
    renderReviews(params);

    await userEvent.setup().click(screen.getByRole("button", { name: "Due Date" }));

    expect(replace).toHaveBeenLastCalledWith(href, { scroll: false });
  });

  it("keeps the chosen order in the URL", () => {
    expect(toReviewSearch(parseReviewListParams({ dueOrder: "desc" }))).toBe("?dueOrder=desc");
    expect(toReviewSearch(parseReviewListParams({ dueOrder: "sideways" }))).toBe("");
  });
});

const cycle = (name: string, deadline: string | null): ReviewCycleListRowDto => ({
  cycleId: `00000000-0000-0000-0000-0000000001${name.length}${name.charCodeAt(0)}`,
  name,
  state: "active",
  reviewType: "standard",
  evaluationStart: "2026-01-01",
  evaluationEnd: "2026-12-31",
  deadline,
  participantCount: 1,
  assignmentCount: 2,
  completedCount: 0,
  submittedCount: 0,
  releasedAt: null,
});

const firstCells = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0]!.textContent);

describe("the deadline of the review cycles", () => {
  it("keeps the order of the API until it is chosen, then sorts by date", async () => {
    render(<ReviewCyclesTable rows={[cycle("Later", "2026-12-30"), cycle("None", null), cycle("Sooner", "2026-02-01")]} />);
    const user = userEvent.setup();

    expect(sortButtons()).toHaveLength(7);
    expect(firstCells()).toEqual([expect.stringContaining("Later"), expect.stringContaining("None"), expect.stringContaining("Sooner")]);

    await user.click(screen.getByRole("button", { name: "Deadline" }));
    expect(header("Deadline")).toHaveAttribute("aria-sort", "ascending");
    expect(firstCells()).toEqual([expect.stringContaining("Sooner"), expect.stringContaining("Later"), expect.stringContaining("None")]);

    await user.click(screen.getByRole("button", { name: "Deadline" }));
    expect(header("Deadline")).toHaveAttribute("aria-sort", "descending");
    expect(firstCells()).toEqual([expect.stringContaining("Later"), expect.stringContaining("Sooner"), expect.stringContaining("None")]);
  });
});

describe("the other headings of the review cycles", () => {
  const row = (name: string, change: Partial<ReviewCycleListRowDto>): ReviewCycleListRowDto => ({ ...cycle(name, "2026-12-01"), ...change });
  const ROWS = [
    row("Bravo", { reviewType: "probationary", evaluationStart: "2026-07-01", participantCount: 10, assignmentCount: 4, submittedCount: 4, state: "completed" }),
    row("Alpha", { reviewType: "standard", evaluationStart: "2026-01-01", participantCount: 2, assignmentCount: 0, submittedCount: 0, state: "draft" }),
    row("Charlie", { reviewType: "360", evaluationStart: "2026-04-01", participantCount: 3, assignmentCount: 4, submittedCount: 1, state: "active" }),
  ];
  const names = () => screen.getAllByRole("row").slice(1).map((line) => within(line).getByRole("link").textContent);

  it.each([
    ["Cycle Name", ["Alpha", "Bravo", "Charlie"], ["Charlie", "Bravo", "Alpha"]],
    ["Review Type", ["Charlie", "Bravo", "Alpha"], ["Alpha", "Bravo", "Charlie"]],
    ["Review Period", ["Alpha", "Charlie", "Bravo"], ["Bravo", "Charlie", "Alpha"]],
    ["Participants", ["Alpha", "Charlie", "Bravo"], ["Bravo", "Charlie", "Alpha"]],
    // Alpha has no assessment yet, so it stays last both ways.
    ["Progress", ["Charlie", "Bravo", "Alpha"], ["Bravo", "Charlie", "Alpha"]],
    ["Status", ["Alpha", "Charlie", "Bravo"], ["Bravo", "Charlie", "Alpha"]],
  ])("sorts by %s both ways", async (heading, ascending, descending) => {
    render(<ReviewCyclesTable rows={ROWS} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: heading }));
    expect(names()).toEqual(ascending);

    await user.click(screen.getByRole("button", { name: heading }));
    expect(names()).toEqual(descending);
  });
});

const behavioral = (name: string, updatedAt: string) => ({
  templateId: `3f2504e0-4f89-41d3-9a0c-0305e82c33${name.charCodeAt(0)}`,
  company: "Mayon Consolidated Inc.",
  name,
  description: null,
  category: null,
  reviewType: null,
  status: "published" as const,
  currentVersion: 1,
  publishedBy: null,
  publishedAt: null,
  createdAt: updatedAt,
  updatedAt,
  questionCount: 1,
});

describe("the last update of the behavioral templates", () => {
  it("sorts by date when it is chosen", async () => {
    render(<BehavioralTemplateList templates={[behavioral("New", "2026-11-05T00:00:00.000Z"), behavioral("Old", "2026-01-05T00:00:00.000Z")]} />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Last Updated" }));

    expect(firstCells()).toEqual([expect.stringContaining("Old"), expect.stringContaining("New")]);
  });
});

describe("the last update of the KPI goal templates", () => {
  const item = (name: string, updatedAt: string) => ({ name, updatedAt, status: "published" as const, position: null });
  const items = [item("middle", "2026-06-01"), item("new", "2026-11-01"), item("old", "2026-01-01")];
  const names = (params: Partial<GoalTemplateListParams>) =>
    selectGoalTemplates(items, { ...DEFAULT_GOAL_TEMPLATE_PARAMS, ...params }).rows.map((row) => row.name);

  it("sorts every match before it cuts the page, and keeps the order of the API until chosen", () => {
    expect(names({})).toEqual(["middle", "new", "old"]);
    expect(names({ updatedOrder: "asc" })).toEqual(["old", "middle", "new"]);
    expect(names({ updatedOrder: "desc" })).toEqual(["new", "middle", "old"]);
  });

  it("keeps the chosen order in the URL", () => {
    const params = parseGoalTemplateParams({ updatedOrder: "desc" });
    expect(buildGoalTemplateHref("/t", params)).toBe("/t?updatedOrder=desc");
    expect(buildGoalTemplateHref("/t", parseGoalTemplateParams({ updatedOrder: "up" }))).toBe("/t");
  });

  it("asks for the order from its column, and goes back to page 1", async () => {
    render(
      <GoalTemplateListing
        rows={[{ ...behavioral("Row", "2026-11-05T00:00:00.000Z"), position: "Engineer", indicatorCount: 1 }]}
        total={30}
        page={2}
        params={{ ...DEFAULT_GOAL_TEMPLATE_PARAMS, page: 2 }}
      />,
    );

    await userEvent.setup().click(screen.getByRole("button", { name: "Last Updated" }));

    expect(replace.mock.calls.at(-1)?.[0]).toBe("/reviews/templates/kpi-goal-template?updatedOrder=asc");
  });
});
