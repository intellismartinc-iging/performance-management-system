import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DonutChart } from "@/components/organisms/donut-chart";

const pieProps = vi.hoisted(() => [] as Record<string, unknown>[]);
const sectorProps = vi.hoisted(() => [] as { startAngle?: number; endAngle?: number }[]);

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    Pie: (props: ComponentProps<typeof actual.Pie>) => {
      pieProps.push(props as Record<string, unknown>);
      return <actual.Pie {...props} />;
    },
    Sector: (props: ComponentProps<typeof actual.Sector>) => {
      sectorProps.push(props);
      return <actual.Sector {...props} />;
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
    sectorProps.length = 0;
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

  // The slice of zero draws no path, so it is left out.
  const groups = (container: HTMLElement) => [...container.querySelectorAll<SVGGElement>('[data-slot="slice"]')].filter((group) => group.querySelector("path"));
  const lifts = (container: HTMLElement) => groups(container).map((group) => group.querySelector<SVGGElement>('[data-slot="slice-lift"]')!);

  it("makes the slice of a hovered legend row active, and fades the others", () => {
    const { container } = draw();

    fireEvent.pointerEnter(row("Completed"));

    expect(row("Completed")).toHaveAttribute("data-active", "true");
    expect(groups(container).map((group) => group.style.opacity)).toEqual(["0.4", "1"]);
    expect(lifts(container).map((lift) => lift.style.transform)).toEqual(["scale(1)", expect.stringMatching(/^scale\(1\.\d+\)$/)]);

    fireEvent.pointerLeave(row("Completed"));

    expect(row("Completed")).not.toHaveAttribute("data-active");
    expect(groups(container).map((group) => group.style.opacity)).toEqual(["1", "1"]);
    expect(lifts(container).map((lift) => lift.style.transform)).toEqual(["scale(1)", "scale(1)"]);
  });

  // The slice itself stays as it is, so its inner edge never leaves the pointer; a copy behind it grows.
  it("grows a slice with a transition that reduced motion turns off, and keeps the slice itself in place", () => {
    const { container } = draw();
    const paths = () => slices(container).map((slice) => slice.getAttribute("d"));
    const before = paths();

    fireEvent.pointerEnter(row("Completed"));

    expect(paths()).toEqual(before);
    for (const lift of lifts(container)) {
      expect(lift).toHaveClass("transition-transform", "duration-(--pms-motion-disclosure)", "motion-reduce:transition-none");
      expect(lift.parentElement!.querySelectorAll(":scope > path")).toHaveLength(1);
    }
    for (const group of groups(container)) expect(group).toHaveClass("transition-opacity", "motion-reduce:transition-none");
  });

  it("marks the legend row of a hovered slice", () => {
    const { container } = draw();

    fireEvent.mouseEnter(container.querySelectorAll(".recharts-pie-sector")[0]);

    expect(row("Submitted")).toHaveAttribute("data-active", "true");
  });

  const hoverFirstSlice = (container: HTMLElement) => fireEvent.mouseEnter(container.querySelectorAll(".recharts-pie-sector")[0]);
  const tooltip = (container: HTMLElement) => container.querySelector<HTMLElement>(".recharts-tooltip-wrapper")!;
  const moveTo = (clientX: number, clientY: number) => fireEvent.mouseMove(screen.getByRole("img", { name: "Review status" }), { clientX, clientY });

  // The card clips at the edge of the figure, so the tooltip stops there. Here the figure is 320 by 200, and the tooltip 128 by 26.
  it("lets its tooltip follow the pointer, right of it and below, and keeps it inside the figure", () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(128);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(26);
    const { container } = draw();
    hoverFirstSlice(container);

    moveTo(40, 30);
    expect(tooltip(container).style.transform).toBe("translate(50px, 40px)");

    // The right edge: 320 - 128.
    moveTo(300, 120);
    expect(tooltip(container).style.transform).toBe("translate(192px, 130px)");

    // The bottom edge: 200 - 26.
    moveTo(100, 190);
    expect(tooltip(container).style.transform).toBe("translate(110px, 174px)");
  });

  // It never goes to the left of the pointer: there the card would cut it, on the left half of a narrow ring.
  it("never flips to the left of the pointer", () => {
    const { container } = draw();
    hoverFirstSlice(container);

    moveTo(300, 120);

    expect(tooltip(container).firstElementChild).not.toHaveClass("-translate-x-full");
    expect(tooltip(container).firstElementChild?.className).not.toContain("translate-x");
  });

  it("does not draw the ring again while the pointer moves", () => {
    const { container } = draw();
    hoverFirstSlice(container);
    const drawn = pieProps.length;

    moveTo(40, 30);
    moveTo(90, 60);

    expect(pieProps).toHaveLength(drawn);
  });

  // The middle covers the whole box and sits later in the page than the chart, so it painted over the tooltip: its blurred
  // word lay on the words of the tooltip. The middle comes first, and the chart with its tooltip is drawn over it.
  it("draws the tooltip over the middle, not under it", () => {
    const { container } = draw();
    const middle = container.querySelector('[data-slot="chart-center"]')!;
    const chart = container.querySelector('[data-slot="chart"]')!;

    expect(middle.compareDocumentPosition(chart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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

  const drawSlices = (values: readonly number[]) =>
    render(
      <DonutChart label="Review status" config={config} data={values.map((value, index) => ({ key: data[index]?.key ?? `more-${index}`, value }))} centerValue={50} centerCaption="Completed" />,
    );
  // Each slice is drawn twice, the slice and its growing copy. The ring runs clockwise from 90 to -270, and a zero slice has no width.
  const arcs = () =>
    [...new Map(sectorProps.map((sector) => [`${sector.startAngle}|${sector.endAngle}`, { start: sector.startAngle!, end: sector.endAngle! }])).values()]
      .filter((arc) => arc.start - arc.end > 0.001)
      .sort((a, b) => b.start - a.start);
  const gaps = () => arcs().map((arc, index, all) => arc.end - (all[index + 1]?.start ?? all[0]!.start - 360));

  // Two neighbors of one color, such as Locked and Not Started, stay apart.
  it.each([
    ["a zero slice at the end", [5, 4, 0]],
    ["a zero slice in the middle", [5, 0, 4]],
    ["a zero slice at the start", [0, 5, 4]],
    // As on the dashboard: only Not Started and Locked hold a review, and the four between are zero.
    ["four zero slices between the two", [5, 0, 0, 0, 0, 4]],
  ])("leaves 2 degrees between neighbors, also where the ring closes, with %s", (_name, values) => {
    drawSlices(values);

    expect(arcs()).toHaveLength(2);
    for (const gap of gaps()) expect(gap).toBeCloseTo(2);
  });

  it("draws a single slice as a full ring, with no notch", () => {
    drawSlices([0, 5, 0]);

    expect(arcs()).toHaveLength(1);
    expect(arcs()[0]!.start - arcs()[0]!.end).toBeCloseTo(360);
  });

  it("draws the icon of a config entry in its legend row, in place of the dot, in the color of the slice", () => {
    render(
      <DonutChart
        label="Review status"
        config={{ ...config, overdue: { ...config.overdue, icon: () => <svg data-testid="overdue-icon" /> } }}
        data={data}
        centerValue={50}
        centerCaption="Completed"
      />,
    );
    const mark = (name: string) => row(name).firstElementChild as HTMLElement;

    expect(within(mark("Overdue")).getByTestId("overdue-icon")).toBeInTheDocument();
    expect(mark("Overdue")).toHaveAttribute("aria-hidden", "true");
    expect(mark("Overdue")).toHaveClass("size-2.5", "[&>svg]:size-full");
    expect(mark("Overdue").style.color).toBe("var(--pms-review-alert-accent)");
    expect(mark("Overdue").style.backgroundColor).toBe("");
    expect(mark("Completed").style.backgroundColor).toBe("var(--pms-review-complete-accent)");
    expect(mark("Completed")).toBeEmptyDOMElement();
  });

  it("marks the row of the slice under the pointer when a slice before it is zero", () => {
    const { container } = drawSlices([0, 5, 4]);

    fireEvent.mouseEnter(container.querySelectorAll(".recharts-pie-sector")[0]!);

    expect(row("Completed")).toHaveAttribute("data-active", "true");
  });

  it("keeps the same slice element through a hover, so nothing flickers", () => {
    const { container } = draw();
    const before = container.querySelector(".recharts-pie-sector path");

    fireEvent.pointerEnter(row("Completed"));

    expect(container.querySelector(".recharts-pie-sector path")).toBe(before);
  });
});
