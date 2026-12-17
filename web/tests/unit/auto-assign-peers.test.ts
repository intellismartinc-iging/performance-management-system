import { describe, expect, it } from "vitest";

import { autoAssignPeers } from "@/features/review-cycles/services/auto-assign-peers";

const person = (employeeId: string, managerId: string | null = null) => ({ employeeId, name: employeeId, managerId });
const PEOPLE = [person("iging", "boss"), person("maria"), person("juan"), person("ana"), person("leo"), person("boss"), person("hr")];
const BARRED = ["hr"];

/** Always takes the first of the people who are left. */
const first = () => 0;
/** Always takes the last one. */
const last = () => 0.999;

const assign = (change: Partial<Parameters<typeof autoAssignPeers>[0]> = {}) =>
  autoAssignPeers({ participantIds: ["iging"], employees: PEOPLE, choices: {}, barredIds: BARRED, quota: 3, random: first, ...change });

describe("auto-assign random peers", () => {
  it("fills a reviewee to the quota, by the random source", () => {
    expect(assign()).toEqual({ iging: ["maria", "juan", "ana"] });
    expect(assign({ random: last })).toEqual({ iging: ["leo", "ana", "juan"] });
  });

  it("keeps the peers that are chosen, and adds each person once", () => {
    expect(assign({ choices: { iging: ["juan"] } })).toEqual({ iging: ["juan", "maria", "ana"] });
  });

  it("never adds the person, their manager, or a barred person, also when too few are left", () => {
    expect(assign({ quota: 10 })).toEqual({ iging: ["maria", "juan", "ana", "leo"] });
  });

  it("changes nothing for a reviewee that meets the quota, and keeps the others as they are", () => {
    const choices = { iging: ["maria", "juan", "ana"], gone: ["leo"] };

    expect(assign({ choices, random: last })).toEqual(choices);
  });

  it("leaves a chosen peer who cannot be one, and does not count them", () => {
    expect(assign({ choices: { iging: ["boss"] } })).toEqual({ iging: ["boss", "maria", "juan", "ana"] });
  });

  it("never passes the most peers that a participant can hold", () => {
    const barred = Array.from({ length: 19 }, (_, index) => person(`hr-${index}`));
    const choices = { iging: barred.map((one) => one.employeeId) };

    const next = assign({ employees: [...PEOPLE, ...barred], barredIds: choices.iging, choices });

    expect(next.iging).toHaveLength(20);
  });
});
