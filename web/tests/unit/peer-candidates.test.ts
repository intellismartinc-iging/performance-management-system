import { describe, expect, it } from "vitest";

import { barredPeerIds, candidatesOf, configuredReviewees, peerStateOf, peerStatusOf, quotaOf } from "@/features/review-cycles/services/peer-candidates";

const person = (employeeId: string, managerId: string | null = null) => ({ employeeId, name: employeeId, managerId });
const PEOPLE = [person("iging", "boss"), person("maria"), person("juan"), person("ana"), person("boss"), person("hr")];
const BARRED = ["hr"];
const idsOf = (chosen: string[] = []) => candidatesOf(PEOPLE, "iging", chosen, BARRED).map((one) => one.employeeId);

describe("who can be a peer (D12)", () => {
  it("leaves out the person, the manager of the person, and the HR administrators", () => {
    expect(idsOf()).toEqual(["maria", "juan", "ana"]);
  });

  it("keeps a chosen person who cannot be one, marked, so HR can remove them", () => {
    const chosen = candidatesOf(PEOPLE, "iging", ["boss", "maria"], BARRED);

    expect(chosen.map((one) => [one.employeeId, one.isBarred])).toEqual([
      ["maria", false],
      ["juan", false],
      ["ana", false],
      ["boss", true],
    ]);
  });
});

describe("the quota", () => {
  it.each([
    ["2", 2],
    ["3", 3],
    ["10", 10],
  ])("takes the anonymity minimum %s", (typed, quota) => {
    expect(quotaOf(typed)).toBe(quota);
  });

  it.each(["", "1", "11", "abc", "2.5"])("has none for %j", (typed) => {
    expect(quotaOf(typed)).toBeNull();
  });

  it.each([
    [0, 3, "pending"],
    [1, 3, "partial"],
    [2, 3, "partial"],
    [3, 3, "met"],
    [4, 3, "met"],
    [2, 2, "met"],
    [0, null, "pending"],
    [5, null, "partial"],
  ] as const)("reads %i peers against %s as %s", (count, quota, status) => {
    expect(peerStatusOf(count, quota)).toBe(status);
  });
});

describe("the state of one reviewee", () => {
  const stateOf = (chosen: string[], quota: number | null = 3) =>
    peerStateOf({ employees: PEOPLE, participantId: "iging", chosen, barredIds: BARRED, quota });

  it("is met by enough people who can be peers", () => {
    expect(stateOf(["maria", "juan", "ana"])).toEqual({ count: 3, status: "met" });
  });

  it("does not count a person who cannot be one", () => {
    expect(stateOf(["maria", "juan", "boss"])).toEqual({ count: 2, status: "partial" });
  });

  it("is not met while one chosen person cannot be a peer: the launch refuses it", () => {
    expect(stateOf(["maria", "juan", "ana", "hr"])).toEqual({ count: 3, status: "partial" });
  });
});

describe("the cycle as a whole", () => {
  it("bars the HR administrators and the chosen HR evaluator", () => {
    const stages = [
      { perspective: "self", evaluatorId: "" },
      { perspective: "hr", evaluatorId: "ana" },
    ];

    expect(barredPeerIds([{ employeeId: "hr" }], stages)).toEqual(["hr", "ana"]);
  });

  it("keeps the reviewees that have enough people who can be their peer", () => {
    const reviewees = [PEOPLE[0]!, PEOPLE[1]!];
    const choices = { iging: ["maria", "juan", "boss"], maria: ["juan", "ana"] };

    const configured = configuredReviewees({ reviewees, employees: PEOPLE, choices, barredIds: BARRED, quota: 2 });

    expect(configured.map((one) => one.employeeId)).toEqual(["maria"]);
  });
});
