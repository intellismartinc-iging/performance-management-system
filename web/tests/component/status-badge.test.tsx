import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusBadge } from "@/components/atoms/status-badge";

describe("a status chip", () => {
  it("draws the fill, the text, and a one pixel edge of its family", () => {
    render(<StatusBadge label="Overdue" tone="alert" />);
    const chip = screen.getByText("Overdue").parentElement;

    // Both classes: without "color:" the class merger reads the edge color as a width and drops one.
    expect(chip).toHaveClass("border", "border-(color:--pms-review-alert-border)");
    expect(chip).toHaveClass("bg-(--pms-review-alert-surface)", "text-(color:--pms-review-alert-ink)");
    expect(chip).not.toHaveClass("border-transparent");
  });
});
