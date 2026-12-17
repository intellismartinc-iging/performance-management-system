import { describe, expect, it } from "vitest";

import { templatesOfPosition } from "@/features/review-cycles/services/position-summary";

const person = (employeeId: string, position: string | null) => ({
  employeeId,
  name: employeeId,
  position,
  department: "Engineering",
  employeeCode: employeeId,
  managerId: null,
  managerName: null,
});
const ENGINEERS = { position: "Engineer", people: [person("iging", "Engineer"), person("juan", "Engineer")] };
const KPI = [{ templateId: "k1", name: "Engineer goals", position: "Engineer", version: 1 }];
const TWO_KPI = [...KPI, { templateId: "k2", name: "Senior goals", position: "Engineer", version: 2 }];
const BEHAVIOR = [{ templateId: "b1", name: "Quarterly review", version: 3 }];
const NO_CHOICE = { kpiChoices: {}, kpiPositionChoices: {}, behavioralPositionChoices: {} };

const summaryOf = (change: Partial<Parameters<typeof templatesOfPosition>[0]> = {}) =>
  templatesOfPosition({
    group: ENGINEERS,
    kpiTemplates: KPI,
    behavioralTemplates: BEHAVIOR,
    choices: NO_CHOICE,
    usesGoals: true,
    usesBehavioral: true,
    ...change,
  });

describe("the templates of a position on the review step", () => {
  it("names the one published KPI template, which the server matches, with nothing chosen", () => {
    expect(summaryOf()).toEqual({ goals: "Engineer goals · v1", behavioral: "Not chosen", customized: 0 });
  });

  it("names what HR chose", () => {
    const choices = { ...NO_CHOICE, kpiPositionChoices: { Engineer: "k2" }, behavioralPositionChoices: { Engineer: "b1" } };

    expect(summaryOf({ kpiTemplates: TWO_KPI, choices })).toEqual({ goals: "Senior goals · v2", behavioral: "Quarterly review · v3", customized: 0 });
  });

  it("says that nothing is chosen where there are several to choose from", () => {
    expect(summaryOf({ kpiTemplates: TWO_KPI }).goals).toBe("Not chosen");
  });

  it("says where none is published", () => {
    expect(summaryOf({ kpiTemplates: [], behavioralTemplates: [] })).toEqual({
      goals: "No published template",
      behavioral: "No published template",
      customized: 0,
    });
  });

  it("has no line for a component that is not chosen", () => {
    expect(summaryOf({ usesGoals: false, usesBehavioral: false })).toEqual({ goals: null, behavioral: null, customized: 0 });
  });

  it("counts the people with a KPI choice of their own", () => {
    const choices = { ...NO_CHOICE, kpiPositionChoices: { Engineer: "k1" }, kpiChoices: { juan: "k2" } };

    expect(summaryOf({ kpiTemplates: TWO_KPI, choices }).customized).toBe(1);
  });
});
