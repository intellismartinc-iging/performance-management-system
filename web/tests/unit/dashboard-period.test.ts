import { describe, expect, it } from "vitest";

import { dashboardHref, parseDashboardParams } from "@/features/dashboard/services/dashboard-period";

const TODAY = "2026-12-10";
const parse = (raw: Record<string, string | string[] | undefined>) => parseDashboardParams(raw, TODAY);

describe("the dashboard period", () => {
  it("is this quarter when the address says nothing", () => {
    expect(parse({})).toEqual({ preset: "quarter", from: "2026-10-01", to: "2026-12-31" });
  });

  it("counts the other presets from today", () => {
    expect(parse({ period: "month" })).toEqual({ preset: "month", from: "2026-12-01", to: "2026-12-31" });
    expect(parse({ period: "year" })).toEqual({ preset: "year", from: "2026-01-01", to: "2026-12-31" });
  });

  it("takes a custom range from the address", () => {
    expect(parse({ period: "custom", from: "2026-02-01", to: "2026-02-28" })).toEqual({ preset: "custom", from: "2026-02-01", to: "2026-02-28" });
  });

  it.each([
    { period: "custom" },
    { period: "custom", from: "2026-03-01", to: "2026-02-01" },
    { period: "custom", from: "soon", to: "2026-02-01" },
    { period: "decade" },
    { period: ["month", "year"] },
  ])("falls back to this quarter for %o", (raw) => {
    expect(parse(raw).preset).toBe("quarter");
  });

  it("always names the period in the address, the default too", () => {
    expect(dashboardHref({ preset: "quarter" })).toBe("/?period=quarter");
    expect(dashboardHref({ preset: "month" })).toBe("/?period=month");
    expect(dashboardHref({ preset: "custom", from: "2026-02-01", to: "2026-02-28" })).toBe("/?period=custom&from=2026-02-01&to=2026-02-28");
  });
});
