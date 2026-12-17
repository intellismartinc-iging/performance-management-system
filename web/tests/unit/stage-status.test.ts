import type { ReviewCycleParticipantDto } from "@pms/shared-types";
import { describe, expect, it } from "vitest";

import { evaluatorCountOf, overallStatusOf, stageCellOf } from "@/features/review-cycles/services/stage-status";

type Work = ReviewCycleParticipantDto["assignments"][number];
const work = (state: Work["state"], perspective: Work["perspective"] = "peer", evaluatorName = "Anonymous peer", isOverdue = false): Work => ({
  assignmentId: `${perspective}-${state}-${evaluatorName}`,
  perspective,
  evaluatorName,
  state,
  isOverdue,
  deadline: null,
});
const all = (...states: Work["state"][]) => states.map((state) => work(state));

describe("where a reviewee stands", () => {
  it.each([
    [[], "not_started"],
    [["completed", "completed"], "completed"],
    [["submitted", "locked"], "in_progress"],
    [["submitted", "submitted"], "in_progress"],
    [["completed", "locked"], "in_progress"],
    [["in_progress", "locked"], "in_progress"],
    [["locked", "locked"], "locked"],
    [["not_started", "locked"], "not_started"],
  ] as const)("reads %j as %s", (states, status) => {
    expect(overallStatusOf(all(...states))).toBe(status);
  });
});

describe("one stage of one reviewee", () => {
  it.each([
    [["completed", "completed"], "completed", 2],
    [["submitted", "completed"], "submitted", 2],
    [["submitted", "not_started", "not_started"], "in_progress", 1],
    [["in_progress"], "in_progress", 0],
    [["locked", "locked"], "locked", 0],
    [["not_started", "locked"], "not_started", 0],
  ] as const)("reads %j as %s", (states, state, submitted) => {
    expect(stageCellOf(all(...states))).toEqual({ state, isOverdue: false, submitted, total: states.length });
  });

  it("is late when one of its reviews is late", () => {
    expect(stageCellOf([work("submitted"), work("not_started", "peer", "Anonymous peer", true)])?.isOverdue).toBe(true);
  });

  it("is nothing for a stage with no review", () => {
    expect(stageCellOf([])).toBeNull();
  });
});

describe("the evaluators of a reviewee", () => {
  it("counts a named person once, and each anonymous review as a person of its own", () => {
    const assignments = [
      work("locked", "self", "Ana"),
      work("locked", "manager", "Maria"),
      work("locked", "hr", "Maria"),
      work("locked", "peer", "Anonymous peer"),
      work("locked", "peer", "Anonymous peer"),
      work("locked", "upward", "Anonymous direct report"),
    ];

    expect(evaluatorCountOf(assignments)).toBe(5);
    expect(evaluatorCountOf([])).toBe(0);
  });
});
