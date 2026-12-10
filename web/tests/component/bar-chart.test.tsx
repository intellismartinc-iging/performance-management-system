import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BarChart } from "@/components/organisms/bar-chart";

const barProps = vi.hoisted(() => [] as Record<string, unknown>[]);

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    Bar: (props: ComponentProps<typeof actual.Bar>) => {
      barProps.push(props as Record<string, unknown>);
      return <actual.Bar {...props} />;
    },
  };
});

const config = {
  draft: { label: "Draft", color: "var(--pms-review-neutral-accent)" },
  verified: { label: "Verified", color: "var(--pms-review-complete-accent)" },
};
const data = [
  { key: "draft", value: 1 },
  { key: "verified", value: 3 },
];
const draw = () => render(<BarChart label="Goal accomplishment status" config={config} data={data} height={160} />);

describe("BarChart", () => {
  // Reduced motion draws the final shapes at once, so their fills can be read.
  afterEach(() => vi.restoreAllMocks());

  beforeEach(() => {
    barProps.length = 0;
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

  it("is drawn inside the chart container, with the colors of the config and a fixed height", () => {
    const { container } = draw();
    const chart = container.querySelector<HTMLElement>('[data-slot="chart"]')!;

    // At least this tall; it takes more when the panel has room.
    expect(chart).toHaveClass("aspect-auto", "absolute", "inset-0");
    expect(chart.parentElement).toHaveStyle({ minHeight: "160px" });
    expect(chart.querySelector("style")?.textContent).toContain("--color-verified: var(--pms-review-complete-accent);");
    expect([...container.querySelectorAll(".recharts-bar-rectangle path")].map((bar) => bar.getAttribute("fill"))).toEqual([
      "var(--color-draft)",
      "var(--color-verified)",
    ]);
  });

  it("draws in step with the numbers, and leaves the motion switch to the reader's setting", () => {
    draw();

    expect(barProps.at(-1)).toMatchObject({ animationDuration: 600, animationBegin: 0 });
    expect(barProps.at(-1)).not.toHaveProperty("isAnimationActive");
  });

  it("counts each value up above its bar", () => {
    const { container } = draw();
    const counters = [...container.querySelectorAll<HTMLElement>(".count-up")];

    expect(counters.map((counter) => counter.style.getPropertyValue("--pms-count-to"))).toEqual(["1", "3"]);
  });

  it("says its numbers in words, and puts no focus stop inside the picture", () => {
    const { container } = draw();

    expect(screen.getByRole("img", { name: "Goal accomplishment status" })).toBeInTheDocument();
    expect(screen.getByText("Goal accomplishment status: Draft 1, Verified 3")).toHaveClass("sr-only");
    expect(container.querySelector("svg[tabindex]")).toBeNull();
  });

  it("names each bar in the muted text color of the theme, not in the grey of the library", () => {
    const { container } = draw();
    const names = [...container.querySelectorAll(".recharts-cartesian-axis-tick-value")];

    expect(names.map((name) => name.textContent)).toEqual(["Draft", "Verified"]);
    for (const name of names) expect(name).toHaveAttribute("fill", "var(--muted-foreground)");
  });

  it("lets the tallest bar fill its track, as in the design", () => {
    const { container } = draw();
    const heightOf = (selector: string) => [...container.querySelectorAll(selector)].map((path) => Number(path.getAttribute("height")));

    expect(heightOf(".recharts-bar-rectangle path").at(-1)).toBe(heightOf(".recharts-bar-background-rectangle path, path.recharts-bar-background-rectangle").at(-1));
  });

  it("draws a track for a bar of zero too, as in the design", () => {
    const { container } = render(<BarChart label="Goals" config={config} data={[{ key: "draft", value: 0 }, { key: "verified", value: 3 }]} />);

    expect(container.querySelectorAll("path.recharts-bar-background-rectangle, .recharts-bar-background-rectangle path")).toHaveLength(2);
  });

  const bars = (container: HTMLElement) => [...container.querySelectorAll(".recharts-bar-rectangle path")];
  const value = (container: HTMLElement, index: number) => container.querySelectorAll<HTMLElement>('[data-slot="bar-value"]')[index];

  it("makes the bar of a hovered number active, and fades the others", () => {
    const { container } = draw();
    const width = Number(bars(container)[1].getAttribute("width"));

    fireEvent.pointerEnter(value(container, 1));

    expect(value(container, 1)).toHaveAttribute("data-active", "true");
    expect(bars(container).map((bar) => bar.getAttribute("fill-opacity"))).toEqual(["0.4", "1"]);
    expect(Number(bars(container)[1].getAttribute("width"))).toBe(width + 6);

    fireEvent.pointerLeave(value(container, 1));

    expect(bars(container).map((bar) => bar.getAttribute("fill-opacity"))).toEqual(["1", "1"]);
  });

  it("makes the bar under the pointer active anywhere in its column", async () => {
    const { container } = draw();

    fireEvent.mouseMove(container.querySelector(".recharts-wrapper")!, { clientX: 240, clientY: 20 });

    await waitFor(() => expect(value(container, 1)).toHaveAttribute("data-active", "true"));
  });

  it("keeps the same bar element through a hover, so nothing flickers", () => {
    const { container } = draw();
    const before = bars(container)[0];

    fireEvent.pointerEnter(value(container, 1));

    expect(bars(container)[0]).toBe(before);
  });
});
