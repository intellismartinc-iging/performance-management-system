import { describe, expect, it } from "vitest";

import { sortByValue } from "@/utils/sort-by-value";

const rows = <T,>(values: T[]) => values.map((value, id) => ({ id, value }));
const sorted = <T extends string | number | null>(values: T[], direction: "asc" | "desc") =>
  sortByValue(rows(values), (row) => row.value, direction).map((row) => row.value);

describe("sorting a column by its value", () => {
  it("orders words both ways, and reads the numbers inside them as numbers", () => {
    const names = ["Cycle 10", "alpha", "Cycle 2", "Bravo"];

    expect(sorted(names, "asc")).toEqual(["alpha", "Bravo", "Cycle 2", "Cycle 10"]);
    expect(sorted(names, "desc")).toEqual(["Cycle 10", "Cycle 2", "Bravo", "alpha"]);
  });

  it("orders numbers both ways, and takes 0 as a number", () => {
    expect(sorted([10, 0, 2], "asc")).toEqual([0, 2, 10]);
    expect(sorted([10, 0, 2], "desc")).toEqual([10, 2, 0]);
  });

  it("keeps a row with no value at the end both ways", () => {
    expect(sorted([null, 0, 5], "asc")).toEqual([0, 5, null]);
    expect(sorted([null, 0, 5], "desc")).toEqual([5, 0, null]);
    expect(sorted(["", "b", "a"], "desc")).toEqual(["b", "a", ""]);
  });

  it("keeps the order of equal rows, and changes no list that it was given", () => {
    const given = rows([1, 1, 0]);

    expect(sortByValue(given, (row) => row.value, "asc").map((row) => row.id)).toEqual([2, 0, 1]);
    expect(given.map((row) => row.id)).toEqual([0, 1, 2]);
  });
});
