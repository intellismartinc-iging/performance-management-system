import { describe, expect, it } from "vitest";

import { EMPTY_WEEK, editedWeekFields } from "@/features/pip/services/plan-forms";
import { withoutFieldErrors, withoutProblems } from "@/utils/form-problems";

describe("withoutProblems", () => {
  const found = { message: "Check the highlighted fields.", fieldErrors: { title: "Enter a title.", body: "Enter a body." }, blockers: ["a"] };

  it("drops the problem of the edited field and keeps the rest of the result, blockers included", () => {
    expect(withoutProblems(found, ["title"], [])).toEqual({ message: "Check the highlighted fields.", fieldErrors: { body: "Enter a body." }, blockers: ["a"] });
  });

  it("drops the summary with the last problem, and only a summary that it is told about", () => {
    const last = { ...found, fieldErrors: { title: "Enter a title." } };

    expect(withoutProblems(last, ["title"], ["Check the highlighted fields."]).message).toBeNull();
    expect(withoutProblems(last, ["title"], ["Another summary."]).message).toBe("Check the highlighted fields.");
  });

  it("returns the same object when the edit touches no problem", () => {
    expect(withoutProblems(found, ["unit"], [])).toBe(found);
  });
});

describe("withoutFieldErrors", () => {
  it("drops the listed fields, and returns the same object when none is there", () => {
    const errors = { a: "A", b: "B" };

    expect(withoutFieldErrors(errors, ["a"])).toEqual({ b: "B" });
    expect(withoutFieldErrors(errors, ["z"])).toBe(errors);
  });
});

describe("editedWeekFields", () => {
  it("names the fields that differ", () => {
    expect(editedWeekFields(EMPTY_WEEK, { ...EMPTY_WEEK, focus: "x", unit: "y" })).toEqual(["focus", "unit"]);
    expect(editedWeekFields(EMPTY_WEEK, EMPTY_WEEK)).toEqual([]);
  });

  // The problem of the end date shows under the start: a new start answers both.
  it("adds the end date when the start changes", () => {
    expect(editedWeekFields(EMPTY_WEEK, { ...EMPTY_WEEK, startDate: "2026-12-07" })).toEqual(["startDate", "endDate"]);
  });
});
