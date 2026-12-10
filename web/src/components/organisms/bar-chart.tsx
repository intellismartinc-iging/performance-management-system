"use client";

import { useCallback, useContext, useMemo, useState } from "react";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, Rectangle, XAxis, YAxis, type BarShapeProps, type MouseHandlerDataParam } from "recharts";

import { CountUp } from "@/components/atoms/count-up";
import { ActiveKeyContext } from "@/components/organisms/active-key";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { DATA_MOTION_MS } from "@/constants/motion";
import { useRedrawKey } from "@/hooks/use-redraw-key";
import type { ChartDatum } from "@/types/chart";

/** How much wider the active bar is, in pixels. */
const ACTIVE_GROWTH = 6;

/** One bar: the active one grows wider and the others fade. */
function ActiveBar(shape: BarShapeProps) {
  const activeKey = useContext(ActiveKeyContext);
  const key = (shape.payload as ChartDatum).key;
  const growth = key === activeKey ? ACTIVE_GROWTH : 0;
  const isFaded = activeKey !== null && key !== activeKey;
  return <Rectangle {...shape} x={shape.x - growth / 2} width={shape.width + growth} fillOpacity={isFaded ? 0.4 : 1} />;
}

const drawBar = (shape: BarShapeProps) => <ActiveBar {...shape} />;

interface BarChartProps {
  /** Describes the chart, for example "Goal accomplishment status". */
  label: string;
  config: ChartConfig;
  data: readonly ChartDatum[];
  height?: number;
}

export function BarChart({ label, config, data, height = 160 }: BarChartProps) {
  // The same array while the pointer moves, or Recharts would run the draw again.
  const rows = useMemo(() => data.map((datum) => ({ ...datum, fill: `var(--color-${datum.key})` })), [data]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const clear = useCallback(() => setActiveKey(null), []);
  const redrawKey = useRedrawKey();
  const activateColumn = useCallback(
    ({ activeTooltipIndex }: MouseHandlerDataParam) => setActiveKey(data[Number(activeTooltipIndex ?? NaN)]?.key ?? null),
    [data],
  );
  const wordOf = useCallback((key: string) => String(config[key]?.label ?? key), [config]);

  // The drawing stays out of a hover: Recharts rebuilds its shapes, and runs the draw again, when
  // Bar or Pie renders anew. The shapes learn the active key from the context instead.
  const drawing = useMemo(
    () => (
      <ChartContainer key={redrawKey} config={config} className="absolute inset-0 aspect-auto" initialDimension={{ width: 320, height }}>
          {/* No keyboard layer: the picture has its numbers in words, and a focus stop cannot live inside an image. */}
          <RechartsBarChart
            data={rows}
            accessibilityLayer={false}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
            // The whole column counts, so a bar of zero can be active too.
            onMouseMove={activateColumn}
            onMouseLeave={clear}
          >
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis
              dataKey="key"
              tickLine={false}
              axisLine={false}
              interval={0}
              tickFormatter={wordOf}
              // `chart.tsx` colors a class that Recharts 3 no longer puts on a tick, so the color is set here.
              tick={{ fill: "var(--muted-foreground)" }}
            />
            <YAxis hide allowDecimals={false} domain={[0, "dataMax"]} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="key" hideLabel />} />
            <Bar
              dataKey="value"
              maxBarSize={40}
              // A bar of zero keeps its track: without a size the library drops both.
              minPointSize={0.01}
              radius={[8, 8, 0, 0]}
              background={{ fill: "var(--muted)", radius: 8 }}
              animationBegin={0}
              animationDuration={DATA_MOTION_MS}
              shape={drawBar}
            />
          </RechartsBarChart>
        </ChartContainer>
    ),
    [redrawKey, config, height, rows, wordOf, activateColumn, clear],
  );

  return (
    <ActiveKeyContext.Provider value={activeKey}>
    <figure className="flex min-w-0 flex-1 flex-col gap-2">
      <div
        aria-hidden="true"
        className="grid justify-items-center text-center text-pms-label font-semibold"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((datum) => (
          <span
            key={datum.key}
            data-slot="bar-value"
            data-active={datum.key === activeKey ? "true" : undefined}
            onPointerEnter={() => setActiveKey(datum.key)}
            onPointerLeave={clear}
            className="rounded-pms-tag px-2 transition-colors duration-(--pms-motion-feedback) data-active:bg-muted"
          >
            <CountUp value={datum.value} />
          </span>
        ))}
      </div>
      <div role="img" aria-label={label} className="relative min-w-0 flex-1" style={{ minHeight: height }}>
        {drawing}
      </div>
      <figcaption className="sr-only">{`${label}: ${data.map((datum) => `${wordOf(datum.key)} ${datum.value}`).join(", ")}`}</figcaption>
    </figure>
    </ActiveKeyContext.Provider>
  );
}

const BAR_HEIGHTS = ["55%", "85%", "40%", "70%"] as const;

/** Same figure, value row, and height as `BarChart`. */
export function BarChartSkeleton({ height = 160 }: { height?: number }) {
  return (
    <figure aria-hidden="true" className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="grid justify-items-center text-pms-label" style={{ gridTemplateColumns: `repeat(${BAR_HEIGHTS.length}, minmax(0, 1fr))` }}>
        {BAR_HEIGHTS.map((barHeight) => (
          <Skeleton key={barHeight} className="h-[1lh] w-4" />
        ))}
      </div>
      <div style={{ minHeight: height }} className="flex min-w-0 flex-1 items-end justify-around gap-3 border-b border-border">
        {BAR_HEIGHTS.map((barHeight) => (
          <Skeleton key={barHeight} style={{ height: barHeight }} className="w-10 rounded-b-none rounded-t-lg" />
        ))}
      </div>
    </figure>
  );
}
