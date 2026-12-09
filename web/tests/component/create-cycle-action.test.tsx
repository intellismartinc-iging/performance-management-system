import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreateCycleAction } from "@/app/(workspace)/review-cycles/create-cycle-action";
import ReviewCyclesPage from "@/app/(workspace)/review-cycles/page";

const { getCurrentUser, getCycleAttention, getReviewCycles } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getCycleAttention: vi.fn(),
  getReviewCycles: vi.fn(),
}));
vi.mock("@/features/review-cycles/services/attention-reader", () => ({ getCycleAttention }));
vi.mock("@/features/auth/services/current-user", () => ({ getCurrentUser }));
vi.mock("@/features/review-cycles/services/review-cycle-reader", () => ({ getReviewCycles }));

const link = () => screen.queryByRole("link", { name: "Create Cycle" });
const renderAction = async () => render(<>{await CreateCycleAction()}</>);

beforeEach(() => {
  getCurrentUser.mockReset().mockReturnValue(new Promise(() => {}));
  getReviewCycles.mockReset().mockResolvedValue({ kind: "ok", data: [] });
});

describe("CreateCycleAction", () => {
  it("offers Create Cycle to an HR administrator", async () => {
    getCurrentUser.mockResolvedValue({ role: "ADMIN" });

    await renderAction();

    expect(link()).toHaveAttribute("href", "/review-cycles/new");
  });

  it.each([{ role: "MANAGER" }, { role: "USER" }, null])("offers nothing to %o", async (user) => {
    getCurrentUser.mockResolvedValue(user);

    await renderAction();

    expect(link()).toBeNull();
  });

  it("shows no button on the register before the role is known", () => {
    render(<ReviewCyclesPage searchParams={new Promise(() => {})} />);

    expect(link()).toBeNull();
  });
});

it("does not load or display cycle attention on the register", async () => {
  getCycleAttention.mockResolvedValue({
    kind: "ok",
    data: [{
      cycleId: "00000000-0000-4000-8000-000000000001",
      name: "Quarterly cycle",
      state: "active",
      activationDate: null,
      problems: [],
      overdueReviews: 1,
      overdueReports: 0,
    }],
  });
  render(<ReviewCyclesPage searchParams={Promise.resolve({})} />);
  await screen.findByText("No review cycles found.");
  expect(getCycleAttention).not.toHaveBeenCalled();
  expect(screen.queryByText("Needs attention")).not.toBeInTheDocument();
});
