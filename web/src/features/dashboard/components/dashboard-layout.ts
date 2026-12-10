/*
 * The boxes of the dashboard, shared by the page and its loading state. Three panels need `xl`: at
 * 1024 px they make the names under the bars overlap.
 */
export const DASHBOARD_PAGE_CLASS = "flex min-h-full w-full min-w-0 flex-col gap-6 px-pms-gutter py-6";
/** The board takes the height that the header leaves. Only the chart row stretches: the lists are three rows tall. */
export const DASHBOARD_BOARD_CLASS = "flex min-w-0 flex-1 flex-col gap-4";
export const DASHBOARD_CARDS_CLASS = "grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4";
export const DASHBOARD_CHARTS_CLASS = "grid min-w-0 grow gap-4 md:grid-cols-2 xl:grid-cols-3";
export const DASHBOARD_LISTS_CLASS = "grid min-w-0 gap-4 lg:grid-cols-2";
export const DASHBOARD_FILTER_CLASS = "w-44";
/** The body of a work list: the room of three rows, however many the data has. */
export const DASHBOARD_LIST_BODY_CLASS = "flex min-h-64 flex-1 flex-col";
/** The rows of the two work lists. */
export const DASHBOARD_LIST_CLASS = "-mx-2 grid divide-y divide-border";
export const DASHBOARD_ROW_CLASS =
  "flex items-center justify-between gap-3 rounded-pms-control px-2 py-3 transition-colors duration-(--pms-motion-feedback) hover:bg-muted";
