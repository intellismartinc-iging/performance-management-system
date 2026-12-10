"use client";

import { useCallback, useContext, useMemo, useState } from "react";
import { Pie, PieChart, Sector, type PieSectorShapeProps } from "recharts";

import { CountUp } from "@/components/atoms/count-up";
import { ActiveKeyContext } from "@/components/organisms/active-key";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { DATA_MOTION_MS } from "@/constants/motion";
import { useRedrawKey } from "@/hooks/use-redraw-key";
import { cn } from "@/lib/utils";
import type { ChartDatum } from "@/types/chart";

/** One slice: the active one grows outward and the others fade. */
function ActiveSector(sector: PieSectorShapeProps) {
  const activeKey = useContext(ActiveKeyContext);
  const key = (sector.payload as ChartDatum).key;
  const isFaded = activeKey !== null && key !== activeKey;
  return <Sector {...sector} outerRadius={sector.outerRadius + (key === activeKey ? ACTIVE_GROWTH : 0)} fillOpacity={isFaded ? 0.4 : 1} />;
}

const drawSector = (sector: PieSectorShapeProps) => <ActiveSector {...sector} />;

interface DonutChartProps {
  /** Describes the chart, for example "Review status". */
  label: string;
  config: ChartConfig;
  data: readonly ChartDatum[];
  /** The share in the middle, 0 to 100. */
  centerValue: number;
  /** The word under it, for example "Completed". */
  centerCaption: string;
  height?: number;
}

/** How far the active slice grows, in pixels. The ring leaves this much room. */
const ACTIVE_GROWTH = 6;

/** The legend sits beside the ring when the card is wide enough, else under it. */
const FIGURE_CLASS = "grid min-w-0 flex-1 items-center gap-4 @2xs:grid-cols-[minmax(0,1fr)_minmax(8rem,auto)]";

export function DonutChart({ label, config, data, centerValue, centerCaption, height = 200 }: DonutChartProps) {
  // The same array while the pointer moves, or Recharts would run the draw again.
  const rows = useMemo(() => data.map((datum) => ({ ...datum, fill: `var(--color-${datum.key})` })), [data]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  // A hovered slice shows a tooltip and the middle softens beside it, never disappears. A legend row does not.
  const [isOverSlice, setIsOverSlice] = useState(false);
  const clear = useCallback(() => {
    setActiveKey(null);
    setIsOverSlice(false);
  }, []);
  const activateSlice = useCallback(
    (_sector: unknown, index: number) => {
      setActiveKey(data[index]?.key ?? null);
      setIsOverSlice(true);
    },
    [data],
  );
  const redrawKey = useRedrawKey();

  // The drawing stays out of a hover: Recharts rebuilds its shapes, and runs the draw again, when
  // Bar or Pie renders anew. The shapes learn the active key from the context instead.
  const drawing = useMemo(
    () => (
      <ChartContainer key={redrawKey} config={config} className="absolute inset-0 aspect-auto" initialDimension={{ width: 200, height }}>
            <PieChart accessibilityLayer={false}>
              {/* In the corner: following the pointer, it would lie on the share in the middle. */}
              <ChartTooltip position={{ x: 0, y: 0 }} content={<ChartTooltipContent nameKey="key" hideLabel />} />
              <Pie
                data={rows}
                dataKey="value"
                nameKey="key"
                innerRadius="68%"
                outerRadius="92%"
                startAngle={90}
                endAngle={-270}
                stroke="none"
                rootTabIndex={-1}
                shape={drawSector}
                onMouseEnter={activateSlice}
                onMouseLeave={clear}
                animationBegin={0}
                animationDuration={DATA_MOTION_MS}
              />
            </PieChart>
          </ChartContainer>
    ),
    [redrawKey, config, height, rows, activateSlice, clear],
  );

  return (
    <ActiveKeyContext.Provider value={activeKey}>
    <div className="@container flex min-w-0 flex-1 flex-col">
      <figure className={FIGURE_CLASS}>
        <div role="img" aria-label={label} className="relative h-full min-w-0 self-stretch" style={{ minHeight: height }}>
          {drawing}
          <div
            data-slot="chart-center"
            className={cn(
              "pointer-events-none absolute inset-0 grid place-content-center justify-items-center transition-[filter] duration-(--pms-motion-feedback)",
              isOverSlice && "blur-pms-soft",
            )}
          >
            <span className="text-pms-metric">
              <CountUp value={centerValue} suffix="%" />
            </span>
            <span className="text-pms-label text-muted-foreground">{centerCaption}</span>
          </div>
        </div>
        <figcaption className="min-w-0">
          <ul className="grid gap-1.5 text-pms-label">
            {data.map((datum) => (
              <li
                key={datum.key}
                data-active={datum.key === activeKey ? "true" : undefined}
                onPointerEnter={() => setActiveKey(datum.key)}
                onPointerLeave={clear}
                className="flex items-center gap-2 rounded-pms-tag px-1 transition-colors duration-(--pms-motion-feedback) data-active:bg-muted"
              >
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: config[datum.key]?.color }} />
                <span className="min-w-0 flex-1">{config[datum.key]?.label}</span>
                <span className="font-semibold">
                  <CountUp value={datum.value} />
                </span>
              </li>
            ))}
          </ul>
        </figcaption>
      </figure>
    </div>
    </ActiveKeyContext.Provider>
  );
}

/** Same figure, ring, and legend rows as `DonutChart`. */
export function DonutChartSkeleton({ height = 200, legendItems = 5 }: { height?: number; legendItems?: number }) {
  return (
    <div className="@container min-w-0">
      <figure aria-hidden="true" className={FIGURE_CLASS}>
        <div style={{ height }} className="relative grid min-w-0 place-items-center">
          <Skeleton style={{ width: height, height }} className="max-w-full rounded-full" />
          <span style={{ width: height * 0.68, height: height * 0.68 }} className="absolute rounded-full bg-card" />
        </div>
        <ul className="grid gap-1.5 text-pms-label">
          {Array.from({ length: legendItems }, (_, index) => (
            <li key={index} className="flex items-center gap-2">
              <Skeleton className="size-2.5 rounded-full" />
              <Skeleton className="h-[1lh] w-24" />
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}
