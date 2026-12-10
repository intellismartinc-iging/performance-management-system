import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DashboardData } from "@/app/(workspace)/(dashboard)/dashboard-content";
import { emptyDashboard } from "../helpers/dashboard";

const getDashboard = vi.fn();
vi.mock("@/features/dashboard/services/dashboard-reader", () => ({ getDashboard: (period: unknown) => getDashboard(period) }));

const show = async () => render(await DashboardData({ period: { from: "2026-10-01", to: "2026-12-31" }, today: "2026-12-10" }));

describe("DashboardData", () => {
  beforeEach(() => getDashboard.mockReset());

  it("asks the API for the days of the period only", async () => {
    getDashboard.mockResolvedValue({ kind: "ok", data: emptyDashboard("hr") });

    await show();

    expect(getDashboard).toHaveBeenCalledWith({ from: "2026-10-01", to: "2026-12-31" });
  });

  it.each(["unavailable", "forbidden", "signed_out"] as const)("says that the read failed (%s) and shows no card or zero", async (kind) => {
    getDashboard.mockResolvedValue({ kind });

    const { container } = await show();

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("term")).toBeNull();
    expect(container).not.toHaveTextContent("0");
  });
});
