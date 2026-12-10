"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { DateRangeField } from "@/components/molecules/date-range-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DASHBOARD_FILTER_CLASS } from "@/features/dashboard/components/dashboard-layout";
import {
  DASHBOARD_PERIODS,
  DASHBOARD_PERIOD_LABELS,
  dashboardHref,
  type DashboardPreset,
  type DashboardSelection,
} from "@/features/dashboard/services/dashboard-period";

/** The one filter of the dashboard. A custom range changes the page only when its days are applied. */
export function DashboardFilter({ selection, today }: { selection: DashboardSelection; today: string }) {
  const router = useRouter();
  const [preset, setPreset] = useState<DashboardPreset>(selection.preset);
  const go = (next: Parameters<typeof dashboardHref>[0]) => router.replace(dashboardHref(next), { scroll: false });

  // A page opened as "/" shows the default period: the address says so, with no second load (the
  // history API keeps the Next router in step).
  const shown = dashboardHref(selection);
  useEffect(() => {
    const { pathname, search } = window.location;
    if (pathname === "/" && `/${search}` !== shown) window.history.replaceState(null, "", shown);
  }, [shown]);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Select<DashboardPreset>
        value={preset}
        onValueChange={(next) => {
          if (next === null) return;
          setPreset(next);
          if (next !== "custom") go({ preset: next });
        }}
      >
        <SelectTrigger aria-label="Period" className={`min-h-pms-touch rounded-pms-control bg-card ${DASHBOARD_FILTER_CLASS}`}>
          <SelectValue>{DASHBOARD_PERIOD_LABELS[preset]}</SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {DASHBOARD_PERIODS.map((value) => (
            <SelectItem key={value} value={value}>
              {DASHBOARD_PERIOD_LABELS[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {preset === "custom" && (
        <div className="w-64 max-w-full">
          <DateRangeField
            label="Date range"
            today={today}
            value={selection.preset === "custom" ? { from: selection.from, to: selection.to } : null}
            onChange={(range) => {
              if (range) return go({ preset: "custom", ...range });
              setPreset("quarter");
              go({ preset: "quarter" });
            }}
          />
        </div>
      )}
    </div>
  );
}
