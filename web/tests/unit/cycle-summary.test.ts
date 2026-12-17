import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";
import { describe, expect, it } from "vitest";

import { daysRemainingWords, submissionOf } from "@/features/review-cycles/services/cycle-summary";

type State = ReviewCycleParticipantDto["assignments"][number]["state"];
const person = (...states: State[]): ReviewCycleParticipantDto => ({
  participantId: "p",
  name: "p",
  position: null,
  department: null,
  assignments: states.map((state, index) => ({ assignmentId: `${index}`, perspective: "self", evaluatorName: "p", state, isOverdue: false, deadline: null })),
});

describe("the submissions of a cycle", () => {
  it("counts submitted and completed work, and everything else as pending, Locked too", () => {
    const people = [person("submitted", "completed", "locked"), person("not_started", "in_progress", "submitted")];

    expect(submissionOf(people)).toEqual({ submitted: 3, total: 6, pending: 3, percent: 50 });
  });

  it("keeps one decimal of the share", () => {
    expect(submissionOf([person("submitted", "submitted", "locked")])?.percent).toBe(66.7);
  });

  it("is null before a cycle has an assessment", () => {
    expect(submissionOf([person()])).toBeNull();
    expect(submissionOf([])).toBeNull();
  });
});

const cycle = (state: ReviewCycleDetailDto["state"], deadlines: string[] = [], activationDate: string | null = null) => ({
  state,
  activationDate,
  stages: deadlines.map((deadline, index) => ({ stageId: `${index}`, cycleId: "c", perspective: "self" as const, evaluatorRole: "employee", evaluatorId: null, sortOrder: index, deadline })),
});
// 2026-12-18T15:59:59Z is the end of Dec 18 in Manila.
const ENDS = ["2026-12-04T15:59:59.000Z", "2026-12-18T15:59:59.000Z"];

describe("the days that are left", () => {
  it.each([
    ["2026-12-04", "14 Days Remaining"],
    ["2026-12-17", "1 Day Remaining"],
    ["2026-12-18", "Due Today"],
    ["2026-12-19", "1 Day Overdue"],
    ["2026-12-21", "3 Days Overdue"],
  ])("counts from %s to the last deadline of an active cycle", (today, words) => {
    expect(daysRemainingWords(cycle("active", ENDS), today)).toBe(words);
  });

  it("reads the day of a deadline in Manila", () => {
    // 2026-12-18T16:30Z is Dec 19 in Manila.
    expect(daysRemainingWords(cycle("active", ["2026-12-18T16:30:00.000Z"]), "2026-12-19")).toBe("Due Today");
  });

  it.each([
    ["2027-01-01", "Starts in 4 Days"],
    ["2027-01-04", "Starts in 1 Day"],
    ["2027-01-05", "Starts Today"],
    ["2027-01-06", null],
  ])("counts from %s to the start of a scheduled cycle", (today, words) => {
    expect(daysRemainingWords(cycle("scheduled", ENDS, "2027-01-05"), today)).toBe(words);
  });

  it.each(["draft", "completed", "cancelled"] as const)("says nothing for a %s cycle", (state) => {
    expect(daysRemainingWords(cycle(state, ENDS), "2026-12-01")).toBeNull();
  });
});
