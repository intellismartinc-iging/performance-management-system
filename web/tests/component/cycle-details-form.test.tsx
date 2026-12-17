import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CycleDetailsForm } from "@/features/review-cycles/components/cycle-details-form";

const VALUES = {
  name: "CY2027-Q1",
  reviewType: "standard" as const,
  evaluationStart: "2027-01-01",
  evaluationEnd: "2027-03-31",
  assessmentStart: "2027-04-01",
  description: "Yearly review",
};

const section = (name: string) => within(screen.getByRole("group", { name }));
const input = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;

describe("CycleDetailsForm", () => {
  it("has three cards, in order, each with its line", () => {
    const { container } = render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} />);

    expect(Array.from(container.querySelectorAll("legend"), (legend) => legend.textContent)).toEqual([
      "Basic Information",
      "Evaluation Period",
      "Assessment Schedule",
    ]);
    expect(screen.getByText("The period of employee performance being evaluated.")).toBeTruthy();
    expect(
      screen.getByText("The first stage opens on this date. The final deadline comes from the last stage in Step 4. Dates are in Asia/Manila time."),
    ).toBeTruthy();
  });

  it("shows the values of the draft in their cards", () => {
    render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} />);

    expect((section("Basic Information").getByLabelText(/^Cycle Name/) as HTMLInputElement).value).toBe("CY2027-Q1");
    expect((section("Evaluation Period").getByLabelText(/^Evaluation Start Date/) as HTMLInputElement).value).toBe("2027-01-01");
    expect((section("Evaluation Period").getByLabelText(/^Evaluation End Date/) as HTMLInputElement).value).toBe("2027-03-31");
    expect((section("Assessment Schedule").getByLabelText(/^Assessment Start Date/) as HTMLInputElement).value).toBe("2027-04-01");
  });

  it("marks every field but the description as required, for the eye and for a screen reader", () => {
    const { container } = render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} />);

    const marked = Array.from(container.querySelectorAll("label"))
      .map((label) => label.textContent)
      .filter((text) => text?.endsWith("*"));
    expect(marked).toEqual(["Cycle Name*", "Review Type*", "Evaluation Start Date*", "Evaluation End Date*", "Assessment Start Date*"]);
    for (const label of [/^Cycle Name/, /^Evaluation Start Date/, /^Evaluation End Date/, /^Assessment Start Date/]) {
      expect(input(label).getAttribute("aria-required")).toBe("true");
    }
    expect(input(/^Description/).getAttribute("aria-required")).toBeNull();
  });

  it("says what to type where a field is empty", () => {
    render(<CycleDetailsForm values={{ ...VALUES, name: "", description: "" }} onChange={vi.fn()} />);

    expect(input(/^Cycle Name/).placeholder).toBe("Enter cycle name");
    expect(input(/^Description/).placeholder).toBe("Enter description");
  });

  it("holds no field of a later step", () => {
    render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} />);

    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByLabelText(/Deadline/)).toBeNull();
  });

  it("takes an optional description", async () => {
    const onChange = vi.fn();
    render(<CycleDetailsForm values={{ ...VALUES, description: "" }} onChange={onChange} />);
    const description = screen.getByLabelText("Description (optional)") as HTMLTextAreaElement;

    expect(description.maxLength).toBe(2000);
    await userEvent.setup().type(description, "Q");

    expect(onChange).toHaveBeenCalledWith({ description: "Q" });
  });

  it("reports the field that changed, with the new value", async () => {
    const onChange = vi.fn();
    render(<CycleDetailsForm values={{ ...VALUES, name: "" }} onChange={onChange} />);

    await userEvent.setup().type(input(/^Cycle Name/), "Q");

    expect(onChange).toHaveBeenCalledWith({ name: "Q" });
  });

  it("names the review type in words, and offers the four types of the PRD", async () => {
    const user = userEvent.setup();
    render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} />);

    expect(screen.getByText("Standard Performance Review")).toBeTruthy();
    await user.click(screen.getByRole("combobox", { name: /review type/i }));

    for (const label of ["360° Feedback", "Probationary Review", "Project-Based Review"]) {
      expect(await screen.findByRole("option", { name: label })).toBeTruthy();
    }
  });

  it("sends the code of the type that the user picks, not its words", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<CycleDetailsForm values={VALUES} onChange={onChange} />);

    await user.click(screen.getByRole("combobox", { name: /review type/i }));
    await user.click(await screen.findByRole("option", { name: "Probationary Review" }));

    expect(onChange).toHaveBeenCalledWith({ reviewType: "probationary" });
  });

  it("shows the message of a field under it, and marks the field invalid", () => {
    render(<CycleDetailsForm values={VALUES} onChange={vi.fn()} errors={{ evaluationEnd: "The period end cannot be before the period start." }} />);

    expect(input(/^Evaluation End Date/).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("The period end cannot be before the period start.")).toBeTruthy();
  });
});
