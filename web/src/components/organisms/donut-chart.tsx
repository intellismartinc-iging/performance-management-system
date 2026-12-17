"use client";

import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent } from "react";
import { Pie, PieChart, Sector, type PieSectorShapeProps } from "recharts";

import { CountUp } from "@/components/atoms/count-up";
import { ActiveKeyContext } from "@/components/organisms/active-key";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { DATA_MOTION_MS } from "@/constants/motion";
import { useRedrawKey } from "@/hooks/use-redraw-key";
import { cn } from "@/lib/utils";
import type { ChartDatum } from "@/types/chart";

/**
 * One slice: the active one grows outward and the others fade. A copy behind the slice grows, so
 * the inner edge stays where it is and never leaves a pointer that rests on it. The group fades, not
 * each path, so the copy does not darken a faded slice.
 */
function ActiveSector(sector: PieSectorShapeProps) {
  const activeKey = useContext(ActiveKeyContext);
  const key = (sector.payload as ChartDatum).key;
  const isFaded = activeKey !== null && key !== activeKey;
  const scale = key === activeKey ? (sector.outerRadius + ACTIVE_GROWTH) / sector.outerRadius : 1;
  return (
    <g data-slot="slice" className={SLICE_CLASS} style={{ opacity: isFaded ? 0.4 : 1 }}>
      <g data-slot="slice-lift" className={LIFT_CLASS} style={{ transform: `scale(${scale})`, transformOrigin: `${sector.cx}px ${sector.cy}px` }}>
        <Sector {...sector} />
      </g>
      <Sector {...sector} />
    </g>
  );
}

const drawSector = (sector: PieSectorShapeProps) => <ActiveSector {...sector} />;

/** Where the tooltip goes, in the box of the ring. */
interface TooltipSpot {
  x: number;
  y: number;
}

const TooltipSpotContext = createContext<TooltipSpot | null>(null);

/** The tooltip follows the pointer with the glide of the bar chart. A context, so a move of the pointer does not draw the ring again. */
function DonutTooltip() {
  const spot = useContext(TooltipSpotContext);
  return <ChartTooltip position={spot ?? undefined} content={<ChartTooltipContent nameKey="key" hideLabel />} />;
}

/** The mark of a legend row: the icon of the entry, or a dot, in the color of the slice. */
function LegendMark({ entry }: { entry: ChartConfig[string] | undefined }) {
  const Icon = entry?.icon;
  if (Icon) {
    return (
      <span aria-hidden="true" className="size-2.5 shrink-0 [&>svg]:size-full" style={{ color: entry.color }}>
        <Icon />
      </span>
    );
  }
  return <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry?.color }} />;
}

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
/** The degrees between two slices, so that neighbors of one color stay apart. Recharts leaves none around a single slice. */
const SLICE_GAP = 2;
const SLICE_CLASS = "transition-opacity duration-(--pms-motion-disclosure) ease-pms-enter motion-reduce:transition-none";
const LIFT_CLASS = "transition-transform duration-(--pms-motion-disclosure) ease-pms-enter motion-reduce:transition-none";
/** The gap between the pointer and the tooltip, right of it and below, as in the bar chart. */
const TOOLTIP_OFFSET = 10;

/** The legend sits beside the ring when the card is wide enough, else under it. */
const FIGURE_CLASS = "grid min-w-0 flex-1 items-center gap-4 @2xs:grid-cols-[minmax(0,1fr)_minmax(8rem,auto)]";

export function DonutChart({ label, config, data, centerValue, centerCaption, height = 200 }: DonutChartProps) {
  // The same array while the pointer moves, or Recharts would run the draw again.
  // The ring takes no slice of zero: the animation of Recharts would give it a gap too, and the ring would run over itself.
  const rows = useMemo(() => data.filter((datum) => datum.value > 0).map((datum) => ({ ...datum, fill: `var(--color-${datum.key})` })), [data]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  // A hovered slice shows a tooltip and the middle softens beside it, never disappears. A legend row does not.
  const [isOverSlice, setIsOverSlice] = useState(false);
  const clear = useCallback(() => {
    setActiveKey(null);
    setIsOverSlice(false);
  }, []);
  const activateSlice = useCallback(
    (_sector: unknown, index: number) => {
      setActiveKey(rows[index]?.key ?? null);
      setIsOverSlice(true);
    },
    [rows],
  );
  const redrawKey = useRedrawKey();
  const [spot, setSpot] = useState<TooltipSpot | null>(null);
  const followPointer = useCallback(({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) => {
    const box = currentTarget.getBoundingClientRect();
    // The card clips at the edge of the figure, the ring and its legend: the tooltip stops there.
    const figure = currentTarget.closest("figure")?.getBoundingClientRect() ?? box;
    const tooltip = currentTarget.querySelector<HTMLElement>(".recharts-tooltip-wrapper");
    setSpot({
      x: Math.max(0, Math.min(clientX - box.left + TOOLTIP_OFFSET, figure.right - box.left - (tooltip?.offsetWidth ?? 0))),
      y: Math.max(0, Math.min(clientY - box.top + TOOLTIP_OFFSET, figure.bottom - box.top - (tooltip?.offsetHeight ?? 0))),
    });
  }, []);

  // The drawing stays out of a hover: Recharts rebuilds its shapes, and runs the draw again, when
  // Bar or Pie renders anew. The shapes learn the active key from the context instead.
  const drawing = useMemo(
    () => (
      <ChartContainer key={redrawKey} config={config} className="absolute inset-0 aspect-auto" initialDimension={{ width: 200, height }}>
            <PieChart accessibilityLayer={false}>
              <DonutTooltip />
              <Pie
                data={rows}
                paddingAngle={SLICE_GAP}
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
        <div role="img" aria-label={label} className="relative h-full min-w-0 self-stretch" style={{ minHeight: height }} onMouseMove={followPointer}>
          {/* First, so that the chart and its tooltip are drawn over it: both are positioned, and the later one wins. */}
          <div
            data-slot="chart-center"
            className={cn(
              "pointer-events-none absolute inset-0 grid place-content-center justify-items-center transition-[filter] duration-(--pms-motion-disclosure) motion-reduce:transition-none",
              isOverSlice && "blur-pms-soft",
            )}
          >
            <span className="text-pms-metric">
              <CountUp value={centerValue} suffix="%" />
            </span>
            <span className="text-pms-label text-muted-foreground">{centerCaption}</span>
          </div>
          <TooltipSpotContext.Provider value={spot}>{drawing}</TooltipSpotContext.Provider>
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
                <LegendMark entry={config[datum.key]} />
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
