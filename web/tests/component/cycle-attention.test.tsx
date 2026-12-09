import type { CycleAttentionItem } from "@/features/review-cycles/services/attention-reader";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CycleAttention } from "@/features/review-cycles/components/cycle-attention";

function item(change: Partial<CycleAttentionItem>): CycleAttentionItem {
  return {
    cycleId: "00000000-0000-0000-0000-000000000141",
    name: "ZZ demo",
    state: "active",
    activationDate: null,
    blockerCount: 0,
    overdueReviews: 0,
    overdueReports: 0,
    ...change,
  };
}

describe("CycleAttention", () => {
  it("shows only positive overdue counts and links active cycles to Progress", () => {
    render(
      <CycleAttention
        onNavigate={() => {}}
        items={[
          item({ overdueReviews: 1, overdueReports: 2 }),
          item({
            cycleId: "00000000-0000-0000-0000-000000000142",
            name: "Reports only",
            overdueReports: 1,
          }),
        ]}
      />,
    );

    const region = within(screen.getByRole("region", { name: "Needs attention" }));
    const [bothCounts, reportsOnly] = region.getAllByRole("listitem");
    expect(within(bothCounts).getByRole("link", { name: "ZZ demo" })).toHaveAttribute(
      "href", "/review-cycles/00000000-0000-0000-0000-000000000141?tab=progress",
    );
    expect(within(bothCounts).getByText("1 overdue review")).toBeInTheDocument();
    expect(within(bothCounts).getByText("2 overdue KPI reports")).toBeInTheDocument();
    expect(within(reportsOnly).getByText("1 overdue KPI report")).toBeInTheDocument();
    expect(within(reportsOnly).queryByText(/overdue review/)).not.toBeInTheDocument();
  });

  it("summarizes scheduled blockers and links to Cycle Details", () => {
    render(
      <CycleAttention
        onNavigate={() => {}}
        items={[
          item({
            state: "scheduled",
            activationDate: "2026-12-01",
            blockerCount: 1,
          }),
          item({
            cycleId: "00000000-0000-0000-0000-000000000142",
            name: "No date",
            state: "scheduled",
            blockerCount: 2,
          }),
        ]}
      />,
    );

    const region = within(screen.getByRole("region", { name: "Needs attention" }));
    const [dated, undated] = region.getAllByRole("listitem");
    expect(within(dated).getByRole("link", { name: "ZZ demo" })).toHaveAttribute(
      "href", "/review-cycles/00000000-0000-0000-0000-000000000141",
    );
    expect(within(dated).getByText("Activation blocked")).toBeInTheDocument();
    expect(within(dated).getByText("Scheduled for Dec 1, 2026")).toBeInTheDocument();
    expect(within(dated).getByText("1 blocker")).toBeInTheDocument();
    expect(within(dated).queryByText("Ana has no manager.")).not.toBeInTheDocument();
    expect(within(undated).getByText("2 blockers")).toBeInTheDocument();
    expect(within(undated).getByText("Activation date not set")).toBeInTheDocument();
  });

  it("shows the total and omits pagination for a single page", () => {
    render(<CycleAttention onNavigate={() => {}} items={Array.from({ length: 3 }, (_, index) =>
      item({ cycleId: String(index), name: "Cycle " + (index + 1), overdueReviews: 2 }),
    )} />);

    const panel = within(screen.getByRole("region", { name: "Needs attention" }));
    expect(panel.getByText("3 cycles")).toBeInTheDocument();
    expect(panel.getAllByRole("listitem")).toHaveLength(3);
    expect(panel.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("pages in the supplied order, keeps at most three rows, and announces the range", async () => {
    const user = userEvent.setup();
    const items = Array.from({ length: 10 }, (_, index) =>
      item({
        cycleId: String(index),
        name: "Cycle " + (10 - index),
        overdueReviews: 2,
      }),
    );
    render(<CycleAttention onNavigate={() => {}} items={items} />);

    const panel = within(screen.getByRole("region", { name: "Needs attention" }));
    const pager = within(panel.getByRole("navigation", { name: "Attention queue pagination" }));
    const previous = pager.getByRole("button", { name: "Previous" });
    const next = pager.getByRole("button", { name: "Next" });
    const names = () => panel.getAllByRole("link").map((link) => link.textContent);

    expect(panel.getByText("10 cycles")).toBeInTheDocument();
    expect(panel.getByRole("status")).toHaveTextContent("1–3 of 10");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    await user.click(previous);
    expect(names()).toEqual(["Cycle 10", "Cycle 9", "Cycle 8"]);

    await user.click(next);
    expect(panel.getByRole("status")).toHaveTextContent("4–6 of 10");
    expect(names()).toEqual(["Cycle 7", "Cycle 6", "Cycle 5"]);

    await user.click(next);
    await user.click(next);
    expect(panel.getByRole("status")).toHaveTextContent("10 of 10");
    expect(names()).toEqual(["Cycle 1"]);
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveFocus();
    await user.click(next);
    expect(names()).toEqual(["Cycle 1"]);

    await user.click(previous);
    expect(panel.getByRole("status")).toHaveTextContent("7–9 of 10");
    expect(names()).toEqual(["Cycle 4", "Cycle 3", "Cycle 2"]);
  });

  it("clamps the remembered page when refreshed results have fewer pages", async () => {
    const user = userEvent.setup();
    const onNavigate = () => {};
    const items = Array.from({ length: 7 }, (_, index) =>
      item({ cycleId: String(index), name: "Cycle " + (index + 1), overdueReviews: 1 }),
    );
    const { rerender } = render(<CycleAttention items={items} onNavigate={onNavigate} />);

    const next = screen.getByRole("button", { name: "Next" });
    await user.click(next);
    await user.click(next);
    expect(screen.getByRole("status")).toHaveTextContent("7 of 7");

    rerender(<CycleAttention items={items.slice(0, 4)} onNavigate={onNavigate} />);
    expect(screen.getByRole("status")).toHaveTextContent("4 of 4");
    expect(screen.getByRole("link", { name: "Cycle 4" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Cycle 7" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
  });

  it("shows the empty queue and count", () => {
    render(<CycleAttention onNavigate={() => {}} items={[]} />);

    expect(screen.getByText("No cycles need attention.")).toBeInTheDocument();
    expect(screen.getByText("0 cycles")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
