import { formatWorkspaceTime, WORKSPACE_TIME_ZONE, workspaceDay } from "@/utils/workspace-date";

export interface HistoryEntry {
  title: string;
  person: string;
  occurredAt: string | null;
  href?: string;
  isCurrent?: boolean;
  isShown?: boolean;
  reason?: string;
}

const GROUPS = ["Not published", "Today", "Yesterday", "This week", "Last week", "Older"] as const;
type GroupLabel = (typeof GROUPS)[number];

export interface HistoryGroup {
  label: GroupLabel;
  entries: (HistoryEntry & { time: string | null })[];
}

const SHORT_DAY = new Intl.DateTimeFormat("en-US", {
  timeZone: WORKSPACE_TIME_ZONE,
  month: "short",
  day: "numeric",
});
const DAY_MS = 86_400_000;

// Use UTC dates as calendar-day coordinates after resolving the Manila day.
function calendarDay(instant: Date) {
  return new Date(`${workspaceDay(instant)}T00:00:00Z`);
}

function groupLabel(daysAgo: number, daysSinceMonday: number): GroupLabel {
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo <= daysSinceMonday) return "This week";
  if (daysAgo <= daysSinceMonday + 7) return "Last week";
  return "Older";
}

export function groupHistoryEntries(entries: readonly HistoryEntry[], now: Date): HistoryGroup[] {
  const today = calendarDay(now);
  const daysSinceMonday = (today.getUTCDay() + 6) % 7;
  const groups = new Map<GroupLabel, HistoryGroup["entries"]>();
  const ordered = entries.toSorted((a, b) =>
    (b.occurredAt ? Date.parse(b.occurredAt) : 0) - (a.occurredAt ? Date.parse(a.occurredAt) : 0),
  );

  for (const entry of ordered) {
    const instant = entry.occurredAt ? new Date(entry.occurredAt) : null;
    const label = instant
      ? groupLabel((today.getTime() - calendarDay(instant).getTime()) / DAY_MS, daysSinceMonday)
      : "Not published";
    const time = instant && entry.occurredAt
      ? label === "Today" || label === "Yesterday"
        ? formatWorkspaceTime(entry.occurredAt)
        : SHORT_DAY.format(instant)
      : null;
    const row = { ...entry, time };
    const group = groups.get(label);
    if (group) group.push(row);
    else groups.set(label, [row]);
  }

  return GROUPS.flatMap((label) => {
    const entries = groups.get(label);
    return entries ? [{ label, entries }] : [];
  });
}
