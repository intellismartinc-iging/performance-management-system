import { describe, expect, it } from "vitest";

import { formatPeriod } from "@/utils/workspace-date";

describe("a period in words", () => {
  it.each([
    ["2026-07-01", "2026-09-30", "Jul 1 - Sep 30, 2026"],
    ["2026-07-01", "2026-07-31", "Jul 1 - Jul 31, 2026"],
    ["2026-12-01", "2027-01-31", "Dec 1, 2026 - Jan 31, 2027"],
    ["2026-01-01", "2026-12-31", "Jan 1 - Dec 31, 2026"],
  ])("writes %s to %s as %s", (start, end, words) => {
    expect(formatPeriod(start, end)).toBe(words);
  });
});
