import { describe, expect, it } from "vitest";
import { customizedCount, positionKey, positionsOf } from "@/features/review-cycles/services/position-assignments";

const person = (employeeId: string, position: string | null) => ({
  employeeId,
  name: `Person ${employeeId}`,
  position,
  department: "Engineering",
  employeeCode: "EMP-001",
  managerId: null,
  managerName: null,
});

describe("positionsOf", () => {
  it("gathers the people by position, in the order of the names, with those of none at the end", () => {
    const groups = positionsOf([person("1", "Engineer"), person("2", null), person("3", "Analyst"), person("4", "Engineer")]);

    expect(groups.map(({ position, people }) => [position, people.map((each) => each.employeeId)])).toEqual([
      ["Analyst", ["3"]],
      ["Engineer", ["1", "4"]],
      [null, ["2"]],
    ]);
  });

  it("has no group for no people", () => {
    expect(positionsOf([])).toEqual([]);
  });
});

describe("positionKey", () => {
  it("names a position by its text, and the lack of one by an empty text", () => {
    expect([positionKey("Engineer"), positionKey(null)]).toEqual(["Engineer", ""]);
  });
});

describe("customizedCount", () => {
  const people = [person("1", "Engineer"), person("2", "Engineer"), person("3", "Engineer")];

  it("counts the people whose own choice differs from the choice of the position", () => {
    expect(customizedCount(people, { "1": "a", "2": "b" }, "a")).toBe(1);
  });

  it("counts every own choice while the position has none", () => {
    expect(customizedCount(people, { "1": "a", "2": "b" }, undefined)).toBe(2);
  });
});
