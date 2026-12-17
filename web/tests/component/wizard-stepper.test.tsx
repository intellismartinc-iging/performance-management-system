import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StepCard } from "@/components/molecules/step-card";
import { CycleSetupStepper } from "@/features/review-cycles/components/cycle-setup-stepper";

function renderStepper(props: { currentStep: number; furthestStep: number; invalidSteps?: ReadonlySet<number> }) {
  const onStepChange = vi.fn();
  render(<CycleSetupStepper {...props} onStepChange={onStepChange} />);
  const boxes = within(screen.getByRole("navigation", { name: "Review cycle setup" })).getAllByRole("button");
  return { boxes, onStepChange };
}

const isDone = (box: HTMLElement) => box.textContent?.includes("(completed)") === true;

describe("the stepper of the cycle wizard", () => {
  it("has a box for each of the five steps, with its number and its name", () => {
    const { boxes } = renderStepper({ currentStep: 1, furthestStep: 1 });

    expect(boxes.map((box) => box.textContent)).toEqual([
      "1Cycle Details",
      "2Select Reviewees",
      "3Evaluation Setup",
      "4Assessment Workflow",
      "5Review & Launch",
    ]);
  });

  it("marks the current step, and holds the steps beyond the furthest one", () => {
    const { boxes } = renderStepper({ currentStep: 2, furthestStep: 3 });

    expect(boxes.map((box) => box.getAttribute("aria-current"))).toEqual([null, "step", null, null, null]);
    expect(boxes.map((box) => (box as HTMLButtonElement).disabled)).toEqual([false, false, false, true, true]);
  });

  it("calls a step done when it is before the furthest one, and shows a check in place of its number", () => {
    const { boxes } = renderStepper({ currentStep: 3, furthestStep: 3 });

    expect(boxes.map(isDone)).toEqual([true, true, false, false, false]);
    expect(boxes[0]?.querySelector("svg")).not.toBeNull();
    expect(boxes[2]?.querySelector("svg")).toBeNull();
  });

  it("does not call a step done while one of its fields is wrong, and still lets the user open it", () => {
    const { boxes } = renderStepper({ currentStep: 1, furthestStep: 5, invalidSteps: new Set([4]) });

    expect(boxes.map(isDone)).toEqual([false, true, true, false, false]);
    expect((boxes[3] as HTMLButtonElement).disabled).toBe(false);
  });

  it("opens the step whose box is clicked", async () => {
    const { boxes, onStepChange } = renderStepper({ currentStep: 3, furthestStep: 3 });

    await userEvent.setup().click(boxes[0] as HTMLElement);

    expect(onStepChange).toHaveBeenCalledWith(1);
  });
});

describe("the card of a wizard step", () => {
  it("says which step of how many it is, its title, and what it is for", () => {
    render(<StepCard step={2} total={5} title="Select Reviewees" line="Select employees." />);

    expect(screen.getByText("Step 2 of 5")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Select Reviewees" })).toBeTruthy();
    expect(screen.getByText("Select employees.")).toBeTruthy();
  });
});

describe("the look of the stepper", () => {
  it("writes the current step in the ink of a tint, so it reads on its light fill in both themes", () => {
    const { boxes } = renderStepper({ currentStep: 2, furthestStep: 2 });

    expect(boxes[1]).toHaveClass("bg-(--pms-review-complete-surface)", "text-(color:--pms-ink-on-tint)");
    expect(boxes[1]).not.toHaveClass("text-foreground");
  });

  it("shows the names only where the stepper itself has room, and keeps every name for readers", () => {
    const { boxes } = renderStepper({ currentStep: 2, furthestStep: 2 });

    for (const name of ["Cycle Details", "Select Reviewees", "Review & Launch"]) {
      // By the width of the stepper, not of the screen: the sidebar takes some of the screen.
      expect(screen.getByText(name)).toHaveClass("sr-only", "@4xl:not-sr-only");
    }
    expect(screen.getByRole("navigation", { name: "Review cycle setup" })).toHaveClass("@container");
    expect(boxes.map((box) => box.closest("li")?.classList.contains("flex-1"))).toEqual([true, true, true, true, true]);
  });
});
