import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CountUp } from "@/components/atoms/count-up";
import { MetricCard } from "@/components/molecules/metric-card";

const card = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="card"]')!;

describe("MetricCard", () => {
  it("takes a counting number as its value", () => {
    render(<MetricCard label="Pending Assessments" value={<CountUp value={8} />} />);

    expect(screen.getByRole("definition")).toHaveTextContent("8");
  });

  it("takes the hover of its place, and stays a card that leads nowhere", () => {
    const { container } = render(<MetricCard label="Pending Assessments" value={8} className="hover:ring-primary" />);

    expect(card(container)).toHaveClass("h-full", "hover:ring-primary");
    expect(screen.queryByRole("link")).toBeNull();
  });
});
