import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CountUp } from "@/components/atoms/count-up";

const drawn = (container: HTMLElement) => container.querySelector<HTMLElement>(".count-up")!;

describe("CountUp", () => {
  it("gives a screen reader the final number, never a number on the way", () => {
    render(<CountUp value={50} suffix="%" />);

    expect(screen.getByText("50%")).toHaveClass("sr-only");
  });

  it("hands the value and the suffix to the drawn counter, hidden from a screen reader", () => {
    const { container } = render(<CountUp value={24} />);

    expect(drawn(container)).toHaveAttribute("aria-hidden", "true");
    expect(drawn(container).style.getPropertyValue("--pms-count-to")).toBe("24");
    expect(drawn(container)).toHaveAttribute("data-suffix", "");
  });

  it("rounds, because a counter holds whole numbers", () => {
    const { container } = render(<CountUp value={66.7} suffix="%" />);

    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(drawn(container).style.getPropertyValue("--pms-count-to")).toBe("67");
  });
});
