import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DonutChart } from "@/components/organisms/donut-chart";

const pieProps = vi.hoisted(() => [] as Record<string, unknown>[]);

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    Pie: (props: ComponentProps<typeof actual.Pie>) => {
      pieProps.push(props as Record<string, unknown>);
      return <actual.Pie {...props} />;
    },
  };
});

const config = {
  submitted: { label: "Submitted", color: "var(--pms-review-queued-accent)" },
  completed: { label: "Completed", color: "var(--pms-review-complete-accent)" },
  overdue: { label: "Overdue", color: "var(--pms-review-alert-accent)" },
};
const data = [
  { key: "submitted", value: 5 },
  { key: "completed", value: 4 },
  { key: "overdue", value: 0 },
];
const draw = () =>
  render(<DonutChart label="Review status" config={config} data={data} centerValue={50} centerCaption="Completed" />);

describe("DonutChart", () => {
  afterEach(() => vi.restoreAllMocks());

  beforeEach(() => {
    pieProps.length = 0;
    // jsdom has no layout: without a size the chart draws nothing.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 320, 200));
    window.matchMedia = (query: string) => ({
      matches: query.includes("reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    });
  });

  it("is drawn inside the chart container with the colors of the config", () => {
    const { container } = draw();
    const chart = container.querySelector<HTMLElement>('[data-slot="chart"]')!;

    expect(chart).toHaveClass("aspect-auto");
    expect(chart.querySelector("style")?.textContent).toContain("--color-overdue: var(--pms-review-alert-accent);");
    expect([...container.querySelectorAll(".recharts-pie-sector path")].map((slice) => slice.getAttribute("fill"))).toContain(
      "var(--color-completed)",
    );
  });

  it("draws in step with the numbers", () => {
    draw();

    expect(pieProps.at(-1)).toMatchObject({ animationDuration: 600, animationBegin: 0 });
    expect(pieProps.at(-1)).not.toHaveProperty("isAnimationActive");
  });

  it("keeps a zero slice in the legend, with its word and its count", () => {
    draw();
    const rows = screen.getAllByRole("listitem");

    expect(rows.map((row) => within(row).getByText(/^\d+$/).textContent)).toEqual(["5", "4", "0"]);
    expect(rows[2]).toHaveTextContent("Overdue");
  });

  it("shows the share in the middle and counts it up", () => {
    const { container } = draw();
    const middle = container.querySelector<HTMLElement>('[data-slot="chart-center"]')!;

    expect(middle).toHaveTextContent("50%Completed");
    expect(middle.querySelector<HTMLElement>(".count-up")?.dataset.suffix).toBe("%");
  });

  it("puts no focus stop inside the picture", () => {
    draw();

    expect(screen.getByRole("img", { name: "Review status" }).querySelector('[tabindex="0"]')).toBeNull();
  });

  const slices = (container: HTMLElement) => [...container.querySelectorAll(".recharts-pie-sector path")];
  const row = (name: string) => within(screen.getByRole("list")).getByText(name).closest("li")!;

  it("makes the slice of a hovered legend row active, and fades the others", () => {
    const { container } = draw();
    const before = slices(container).map((slice) => slice.getAttribute("d"));

    fireEvent.pointerEnter(row("Completed"));

    expect(row("Completed")).toHaveAttribute("data-active", "true");
    expect(slices(container).map((slice) => slice.getAttribute("fill-opacity"))).toEqual(["0.4", "1"]);
    expect(slices(container)[1].getAttribute("d")).not.toBe(before[1]);

    fireEvent.pointerLeave(row("Completed"));

    expect(row("Completed")).not.toHaveAttribute("data-active");
    expect(slices(container).map((slice) => slice.getAttribute("d"))).toEqual(before);
  });

  it("marks the legend row of a hovered slice", () => {
    const { container } = draw();

    fireEvent.mouseEnter(container.querySelectorAll(".recharts-pie-sector")[0]);

    expect(row("Submitted")).toHaveAttribute("data-active", "true");
  });

  it("pins its tooltip to the corner, so it never covers the share in the middle", () => {
    const { container } = draw();

    fireEvent.mouseEnter(container.querySelectorAll(".recharts-pie-sector")[0]);

    expect(container.querySelector<HTMLElement>(".recharts-tooltip-wrapper")?.style.transform).toMatch(/^translate\(0px(, 0px)?\)$/);
  });

  it("blurs the middle under the tooltip while a slice is under the pointer, and never removes it", () => {
    const { container } = draw();
    const middle = container.querySelector<HTMLElement>('[data-slot="chart-center"]')!;

    fireEvent.pointerEnter(row("Completed"));
    expect(middle).not.toHaveClass("blur-pms-soft");
    fireEvent.pointerLeave(row("Completed"));

    // The library draws the sectors anew after a change, so the slice is read now.
    const slice = container.querySelectorAll(".recharts-pie-sector")[0];
    fireEvent.mouseEnter(slice);
    expect(middle).toHaveClass("blur-pms-soft");
    expect(middle).not.toHaveClass("opacity-0", "invisible", "hidden");
    expect(middle).toHaveTextContent("50%Completed");
    fireEvent.mouseLeave(slice);
    expect(middle).not.toHaveClass("blur-pms-soft");
  });

  it("keeps the same slice element through a hover, so nothing flickers", () => {
    const { container } = draw();
    const before = container.querySelector(".recharts-pie-sector path");

    fireEvent.pointerEnter(row("Completed"));

    expect(container.querySelector(".recharts-pie-sector path")).toBe(before);
  });
});
