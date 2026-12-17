/** The workspace shows dates in Manila time. */
export const WORKSPACE_TIME_ZONE = "Asia/Manila";

const DATE_FORMAT = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: WORKSPACE_TIME_ZONE,
});

/** An ISO timestamp as a workspace-time date, or "Not set" for null. */
export function formatWorkspaceDate(value: string | null): string {
  return value ? DATE_FORMAT.format(new Date(value)) : "Not set";
}

export function formatWorkspaceDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString("en-PH", { timeZone: WORKSPACE_TIME_ZONE }) : "Not set";
}

export function formatWorkspaceDateTimeShort(value: string | null): string {
  return value ? new Date(value).toLocaleString("en-PH", { timeZone: WORKSPACE_TIME_ZONE, dateStyle: "short", timeStyle: "short" }) : "Not set";
}

/** `en-CA` writes a day as YYYY-MM-DD, as a date input and a date column hold it. */
const WORKSPACE_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: WORKSPACE_TIME_ZONE });

/** The calendar day of an instant in Manila, "YYYY-MM-DD", as the API counts deadlines. */
export function workspaceDay(instant: Date): string {
  return WORKSPACE_DAY.format(instant);
}

const TIME_FORMAT = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: WORKSPACE_TIME_ZONE });

/** The time of an instant in Manila, "10:14 AM". */
export function formatWorkspaceTime(value: string): string {
  // Newer ICU writes a narrow no-break space before AM and PM.
  return TIME_FORMAT.format(new Date(value)).replace(/ /g, " ");
}

/** The first day of a period within one year, without the year: the last day says it. */
const MONTH_DAY = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: WORKSPACE_TIME_ZONE });

/** A period of two calendar days, "Jul 1 - Sep 30, 2026". A plain hyphen: `formatRange` changes with ICU. */
export function formatPeriod(start: string, end: string): string {
  const first = start.slice(0, 4) === end.slice(0, 4) ? MONTH_DAY.format(new Date(start)) : formatWorkspaceDate(start);
  return `${first} - ${formatWorkspaceDate(end)}`;
}
