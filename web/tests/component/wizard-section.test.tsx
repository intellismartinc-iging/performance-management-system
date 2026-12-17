import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WizardSection } from "@/features/review-cycles/components/wizard-section";

// A legend takes no part in the gap of its fieldset, so it needs its own space.
describe("a card of a wizard step", () => {
  it("names its group, with a bold title that stands apart from the first field", () => {
    render(
      <WizardSection title="Basic Information">
        <input />
      </WizardSection>,
    );

    expect(screen.getByRole("group", { name: "Basic Information" })).toBeTruthy();
    expect(screen.getByText("Basic Information")).toHaveClass("font-semibold", "mb-3");
  });

  it("shows its number beside the title, outside the name of the group", () => {
    render(
      <WizardSection number={3} title="Position Template Assignments" note="The line." action={<input aria-label="Search position" />}>
        <input />
      </WizardSection>,
    );

    const group = screen.getByRole("group", { name: "Position Template Assignments" });
    expect(screen.getByText("3")).toHaveAttribute("aria-hidden", "true");
    // The action stands in the card, but not in the legend: it does not rename the group.
    expect(within(group).getByRole("textbox", { name: "Search position" })).toBeTruthy();
    expect(group.querySelector("legend input")).toBeNull();
  });

  it("keeps the line close under its title", () => {
    render(
      <WizardSection title="Evaluation Period" note="The period.">
        <input />
      </WizardSection>,
    );

    expect(screen.getByText("Evaluation Period")).toHaveClass("font-semibold", "mb-2");
    expect(screen.getByText("Evaluation Period")).not.toHaveClass("mb-3");
  });
});
