import { render } from "@testing-library/react";
import { Activity } from "react";
import { describe, expect, it } from "vitest";

import { BarChart } from "@/components/organisms/bar-chart";
import { DonutChart } from "@/components/organisms/donut-chart";

const config = { draft: { label: "Draft", color: "var(--pms-review-neutral-accent)" } };
const data = [{ key: "draft", value: 1 }];

// Next keeps a page that was left, inside a hidden `Activity`. Coming back must draw the chart again,
// as the numbers beside it count again.
describe.each([
  ["BarChart", <BarChart key="bar" label="Bars" config={config} data={data} />],
  ["DonutChart", <DonutChart key="donut" label="Ring" config={config} data={data} centerValue={0} centerCaption="Completed" />],
])("%s on a page that comes back", (_name, chart) => {
  it("is mounted anew, so its draw animation runs again", () => {
    const page = (mode: "visible" | "hidden") => <Activity mode={mode}>{chart}</Activity>;
    const { container, rerender } = render(page("visible"));
    const first = container.querySelector('[data-slot="chart"]');

    rerender(page("hidden"));
    rerender(page("visible"));

    expect(first).not.toBeNull();
    expect(container.querySelector('[data-slot="chart"]')).not.toBe(first);
  });
});
