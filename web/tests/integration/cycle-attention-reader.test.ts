import { describe, expect, it, vi } from "vitest";

import { getCycleAttention } from "@/features/review-cycles/services/attention-reader";
import { readApi } from "@/services/api-read";

vi.mock("@/services/api-read", () => ({ readApi: vi.fn() }));
vi.mock("@/features/review-cycles/api/review-cycle-requests", () => ({
  fetchCycleAttention: vi.fn(),
}));

describe("getCycleAttention", () => {
  it("returns only display fields and counts readiness problems on the server", async () => {
    const display = {
      cycleId: "00000000-0000-4000-8000-000000000001",
      name: "Quarterly cycle",
      state: "scheduled",
      activationDate: "2026-12-01",
      overdueReviews: 0,
      overdueReports: 0,
    };
    vi.mocked(readApi).mockResolvedValue({
      kind: "ok",
      data: [{ ...display, problems: ["A participant needs a manager."] }],
    });

    expect(await getCycleAttention()).toEqual({
      kind: "ok",
      data: [{ ...display, blockerCount: 1 }],
    });
  });

  it.each(["forbidden", "signed_out", "not_found", "unavailable"] as const)(
    "propagates a %s read without returning cycle rows",
    async (kind) => {
      vi.mocked(readApi).mockResolvedValue({ kind });
      expect(await getCycleAttention()).toEqual({ kind });
    },
  );
});
