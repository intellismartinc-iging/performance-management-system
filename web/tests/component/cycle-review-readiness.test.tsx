import type { ReviewCycleReadinessDto } from "@pms/shared-types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CycleReviewSummary } from "@/features/review-cycles/components/cycle-review-summary";
import { newCycleDraft } from "@/features/review-cycles/services/cycle-draft";

const OPTIONS = { employees: [], kpiTemplates: [], behavioralTemplates: [], hrEvaluators: [] };

/** The API reports these three under the details step. Their fields stand on other steps. */
const MOVED = [
  ["verificationDeadline", "Assessment Workflow", 4],
  ["accomplishmentDeadline", "Assessment Workflow", 4],
  ["behavioralWeight", "Evaluation Setup", 3],
] as const;

async function fix(issue: ReviewCycleReadinessDto[number], name: string) {
  const onFix = vi.fn();
  render(<CycleReviewSummary draft={newCycleDraft()} options={OPTIONS} issues={[issue]} onFix={onFix} />);
  await userEvent.setup().click(screen.getByRole("button", { name: `Fix in ${name}` }));
  return onFix;
}

describe("the step that a readiness problem opens", () => {
  it.each(MOVED)("opens the step that holds the field %s, not the step that the API names", async (field, name, step) => {
    const onFix = await fix({ step: "details", field, message: "Set it." }, name);

    expect(onFix).toHaveBeenCalledWith(step);
  });

  it.each([
    ["details", "evaluationEnd", "Cycle Details", 1],
    ["participants", "participants", "Select Reviewees", 2],
    ["kpi", "participants.x.kpi", "Evaluation Setup", 3],
    ["behavioral", "participants.x.behavioral", "Evaluation Setup", 3],
    ["stages", "stages.0.deadline", "Assessment Workflow", 4],
  ] as const)("opens the step of an issue that the API puts under %s", async (apiStep, field, name, step) => {
    const onFix = await fix({ step: apiStep, field, message: "Fix it." }, name);

    expect(onFix).toHaveBeenCalledWith(step);
  });

  it("keeps the step that the API names for every other field", async () => {
    const onFix = await fix({ step: "details", field: "evaluationEnd", message: "Fix it." }, "Cycle Details");

    expect(onFix).toHaveBeenCalledWith(1);
  });
});
