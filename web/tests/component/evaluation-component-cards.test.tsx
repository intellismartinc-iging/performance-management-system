import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EvaluationComponentCards } from "@/features/review-cycles/components/evaluation-component-cards";
import { newCycleDraft } from "@/features/review-cycles/services/cycle-draft";

const VALUES = { ...newCycleDraft(), goalsWeight: "60", behavioralWeight: "40" };

function renderCards(change: Partial<typeof VALUES> = {}, errors: Record<string, string> = {}) {
  const onChange = vi.fn();
  render(<EvaluationComponentCards values={{ ...VALUES, ...change }} onChange={onChange} errors={errors} />);
  return onChange;
}

const box = (name: string) => screen.getByRole("checkbox", { name });
const weight = (name: string) => screen.queryByRole("textbox", { name: `${name} weight, percent` });

describe("the components of a cycle", () => {
  it("are two numbered cards with their lines", () => {
    renderCards();

    expect(screen.getByRole("group", { name: "Evaluation Components" })).toBeTruthy();
    expect(screen.getByText("Choose which aspects of performance will be evaluated in this review cycle.")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Evaluation Weighting" })).toBeTruthy();
    expect(screen.getByText("Set the distribution of scores between the selected components.")).toBeTruthy();
  });

  it("offers each component as a box with its own name and line, and reports the choice", async () => {
    const onChange = renderCards();

    expect(box("Goals Performance")).toBeChecked();
    expect(box("Goals Performance")).toHaveAccessibleDescription("Evaluate measurable objectives, KPIs, and accomplishments.");
    expect(box("Behavioral Performance")).toHaveAccessibleDescription("Evaluate competencies, work behaviors, and professional skills.");
    await userEvent.setup().click(screen.getByText("Evaluate competencies, work behaviors, and professional skills."));

    expect(onChange).toHaveBeenCalledWith({ usesBehavioral: false });
  });

  it("marks a chosen card with the primary border", () => {
    renderCards({ usesBehavioral: false });

    expect(box("Goals Performance").closest("label")).toHaveClass("border-primary");
    expect(box("Behavioral Performance").closest("label")).not.toHaveClass("border-primary");
  });

  it("asks for one component when none is chosen, and marks the boxes once the save refuses it", () => {
    renderCards({ usesGoals: false, usesBehavioral: false }, { behavioralWeight: "The weights must total 100%." });

    expect(screen.getByText("Choose at least one component.")).toBeTruthy();
    expect(box("Goals Performance")).toHaveAttribute("aria-invalid", "true");
    expect(weight("Goals Performance")).toBeNull();
    expect(weight("Behavioral Performance")).toBeNull();
  });
});

describe("the weighting of a cycle", () => {
  it("takes a required percent for each component, and reports what is typed", async () => {
    const onChange = renderCards({ goalsWeight: "" });

    expect(weight("Behavioral Performance")).toHaveValue("40");
    expect(weight("Goals Performance")).toHaveAttribute("aria-required", "true");
    await userEvent.setup().type(weight("Goals Performance")!, "7");

    expect(onChange).toHaveBeenCalledWith({ goalsWeight: "7" });
  });

  it("gives a component that stands alone the whole weight, which cannot be edited", () => {
    renderCards({ usesBehavioral: false });

    expect(weight("Goals Performance")).toHaveValue("100");
    expect(weight("Goals Performance")).toHaveAttribute("readonly");
    expect(weight("Behavioral Performance")).toBeNull();
  });

  it("shows why a weight is refused under its field, and points the field at it", () => {
    renderCards({}, { behavioralWeight: "The weights must total 100%." });

    const field = weight("Behavioral Performance")!;
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription("The weights must total 100%.");
    expect(weight("Goals Performance")).toHaveAttribute("aria-invalid", "false");
  });
});
