import { describe, expect, it } from "vitest";

import type { StageDraft } from "@/features/review-cycles/services/cycle-draft";
import { toggled } from "@/features/review-cycles/services/stage-order";

const stage = (perspective: StageDraft["perspective"]): StageDraft => ({ perspective, deadline: "2027-04-07", evaluatorId: "" });
const STAGES = [stage("self"), stage("manager"), stage("hr")];
const orderOf = (stages: readonly StageDraft[]) => stages.map((one) => one.perspective);

describe("the optional stages", () => {
  it("adds a peer stage and an upward stage after the manager and before HR", () => {
    const withUpward = toggled(STAGES, "upward", true);

    expect(orderOf(withUpward)).toEqual(["self", "manager", "upward", "hr"]);
    expect(orderOf(toggled(withUpward, "peer", true))).toEqual(["self", "manager", "peer", "upward", "hr"]);
  });

  it("removes a stage that is unchecked, and keeps the deadlines of the others", () => {
    const withPeer = [stage("self"), stage("manager"), stage("peer"), stage("hr")];

    expect(toggled(withPeer, "peer", false)).toEqual(STAGES);
  });
});
