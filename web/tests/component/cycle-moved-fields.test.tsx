import type { ReviewCycleOptionsDto } from "@pms/shared-types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CycleDeadlineFields } from "@/features/review-cycles/components/cycle-moved-fields";
import { StepBody } from "@/features/review-cycles/components/cycle-wizard-step-body";
import { newCycleDraft } from "@/features/review-cycles/services/cycle-draft";

const VALUES = { ...newCycleDraft(), accomplishmentDeadline: "2027-04-15", verificationDeadline: "2027-04-30" };
const OPTIONS: ReviewCycleOptionsDto = { employees: [], kpiTemplates: [], behavioralTemplates: [], hrEvaluators: [] };

function renderStep(step: number) {
  render(
    <StepBody step={step} draft={newCycleDraft()} options={OPTIONS} errors={{}} selectedEmployees={[]} onEdit={vi.fn()} onStep={vi.fn()} />,
  );
}
const group = (name: string) => screen.queryByRole("group", { name });

describe("the accomplishment and verification deadlines", () => {
  it("shows both days, the first one optional and the second one required", () => {
    render(<CycleDeadlineFields values={VALUES} onChange={vi.fn()} />);

    const optional = screen.getByLabelText("Employee Accomplishment Deadline (optional)") as HTMLInputElement;
    const required = screen.getByLabelText(/^Manager Verification Deadline/) as HTMLInputElement;
    expect([optional.value, required.value]).toEqual(["2027-04-15", "2027-04-30"]);
    expect(optional.getAttribute("aria-required")).toBeNull();
    expect(required.getAttribute("aria-required")).toBe("true");
  });

  it("reports the day that changed, and shows its refusal under it", async () => {
    const onChange = vi.fn();
    render(
      <CycleDeadlineFields
        values={{ ...VALUES, verificationDeadline: "" }}
        onChange={onChange}
        errors={{ verificationDeadline: "The verification deadline cannot be before assessment starts." }}
      />,
    );
    const field = screen.getByLabelText(/^Manager Verification Deadline/);

    await userEvent.setup().type(field, "2027-05-01");

    expect(onChange).toHaveBeenCalledWith({ verificationDeadline: "2027-05-01" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("The verification deadline cannot be before assessment starts.")).toBeTruthy();
  });
});

describe("where the fields that left step 1 stand", () => {
  it("has the components on step 3", () => {
    renderStep(3);

    expect(group("Evaluation Components")).not.toBeNull();
    expect(group("Assessment Visibility")).toBeNull();
  });

  it("has the two deadlines in the self card, and the visibility after the stages, on step 4", () => {
    renderStep(4);

    const deadlines = group("Goal Accomplishment & Verification")!;
    const visibility = group("Assessment Visibility")!;
    const firstStage = screen.getByRole("region", { name: "Self-Assessment" });
    expect(firstStage.contains(deadlines)).toBe(true);
    expect(firstStage.compareDocumentPosition(visibility) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(group("Evaluation Components")).toBeNull();
  });
});
