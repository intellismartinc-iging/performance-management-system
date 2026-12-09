import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { WorkspaceLayout } from "@/layouts/workspace-layout";
import type { WorkspaceRole } from "@/types/role";

const { loadCycleAttention } = vi.hoisted(() => ({ loadCycleAttention: vi.fn() }));

vi.mock("@/features/review-cycles/services/attention-action", () => ({ loadCycleAttention }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

function renderWorkspace(role: WorkspaceRole) {
  render(
    <WorkspaceLayout role={role} accountName="Test Account" firstName="Test">
      <main>Workspace</main>
    </WorkspaceLayout>,
  );
  return screen.getByRole("button", { name: "Notifications" });
}

const attention = {
  kind: "ok",
  data: [{
    cycleId: "00000000-0000-4000-8000-000000000001",
    name: "Quarterly cycle",
    state: "active",
    activationDate: null,
    blockerCount: 0,
    overdueReviews: 2,
    overdueReports: 0,
  }],
};

beforeEach(() => {
  loadCycleAttention.mockReset();
});

it("loads current issues lazily and shares an in-flight read across repeated opens", async () => {
  const pending = Promise.withResolvers<typeof attention>();
  loadCycleAttention.mockReturnValue(pending.promise);
  const user = userEvent.setup();
  const bell = renderWorkspace("hr");

  expect(loadCycleAttention).not.toHaveBeenCalled();
  await user.click(bell);
  const popover = await screen.findByRole("dialog", { name: "Notifications" });
  expect(within(popover).getByText("Loading cycle attention…")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  await user.click(bell);
  expect(loadCycleAttention).toHaveBeenCalledTimes(1);
  expect(loadCycleAttention).toHaveBeenCalledWith();

  await act(async () => pending.resolve(attention));
  expect(await screen.findByRole("link", { name: "Quarterly cycle" })).toBeInTheDocument();
  expect(screen.getByText("1 cycle")).toBeInTheDocument();
  expect(screen.queryByText(/mark.*read/i)).not.toBeInTheDocument();
});

it.each(["manager", "employee"] as const)("does not request cycle attention for %s", async (role) => {
  const bell = renderWorkspace(role);
  await userEvent.setup().click(bell);
  expect(await screen.findByRole("dialog", { name: "Notifications" })).toBeInTheDocument();
  expect(screen.queryByText("Needs attention")).not.toBeInTheDocument();
  expect(loadCycleAttention).not.toHaveBeenCalled();
});

it.each(["forbidden", "signed_out", "unavailable"] as const)(
  "clears prior items on %s and can retry a refreshed empty queue",
  async (kind) => {
    loadCycleAttention
      .mockResolvedValueOnce(attention)
      .mockResolvedValueOnce({ kind })
      .mockResolvedValueOnce({ kind: "ok", data: [] });
    const user = userEvent.setup();
    const bell = renderWorkspace("hr");

    await user.click(bell);
    expect(await screen.findByRole("link", { name: "Quarterly cycle" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(bell);

    const retry = await screen.findByRole("button", { name: "Try again" });
    expect(screen.queryByRole("link", { name: "Quarterly cycle" })).not.toBeInTheDocument();
    expect(screen.queryByText("1 cycle")).not.toBeInTheDocument();

    await user.click(retry);
    expect(await screen.findByText("No cycles need attention.")).toBeInTheDocument();
    expect(screen.getByText("0 cycles")).toBeInTheDocument();
    expect(loadCycleAttention).toHaveBeenCalledTimes(3);
  },
);


it("keeps keyboard focus in the popover while retrying", async () => {
  const pending = Promise.withResolvers<{ kind: "ok"; data: [] }>();
  loadCycleAttention
    .mockResolvedValueOnce({ kind: "unavailable" })
    .mockReturnValueOnce(pending.promise);
  const user = userEvent.setup();
  const bell = renderWorkspace("hr");
  await user.click(bell);

  const retry = await screen.findByRole("button", { name: "Try again" });
  retry.focus();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("heading", { name: "Notifications" })).toHaveFocus();
  await act(async () => pending.resolve({ kind: "ok", data: [] }));
  await user.keyboard("{Escape}");
  expect(bell).toHaveFocus();
});
