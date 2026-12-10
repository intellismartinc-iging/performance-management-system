import { dashboardQuerySchema } from "@pms/shared-types";
import { endOfMonth, endOfQuarter, endOfYear, format, parse, startOfMonth, startOfQuarter, startOfYear } from "date-fns";

export const DASHBOARD_PERIODS = ["month", "quarter", "year", "custom"] as const;
export type DashboardPreset = (typeof DASHBOARD_PERIODS)[number];

export const DASHBOARD_PERIOD_LABELS = {
  month: "This Month",
  quarter: "This Quarter",
  year: "This Year",
  custom: "Custom Range",
} as const satisfies Record<DashboardPreset, string>;

/** The chosen preset and its days, "YYYY-MM-DD", both included. */
export interface DashboardSelection {
  preset: DashboardPreset;
  from: string;
  to: string;
}

const EDGES = {
  month: [startOfMonth, endOfMonth],
  quarter: [startOfQuarter, endOfQuarter],
  year: [startOfYear, endOfYear],
} as const;

function presetRange(preset: keyof typeof EDGES, today: string): DashboardSelection {
  // Local midnight in both directions: `new Date(text)` reads UTC and would shift the day.
  const now = parse(today, "yyyy-MM-dd", new Date());
  const [from, to] = EDGES[preset].map((edge) => format(edge(now), "yyyy-MM-dd"));
  return { preset, from, to };
}

/** The period of the address. Anything it cannot read is This Quarter. `today` is the day in Manila. */
export function parseDashboardParams(raw: Record<string, string | string[] | undefined>, today: string): DashboardSelection {
  const preset = DASHBOARD_PERIODS.find((value) => value === raw.period) ?? "quarter";
  if (preset !== "custom") return presetRange(preset, today);
  const range = dashboardQuerySchema.safeParse({ from: raw.from, to: raw.to });
  return range.success ? { preset, ...range.data } : presetRange("quarter", today);
}

/** The address of a period. It names the default too, so the address always says what is shown. */
export function dashboardHref(selection: { preset: DashboardPreset; from?: string; to?: string }): string {
  const query = new URLSearchParams({ period: selection.preset });
  if (selection.preset === "custom" && selection.from && selection.to) {
    query.set("from", selection.from);
    query.set("to", selection.to);
  }
  return `/?${query}`;
}
