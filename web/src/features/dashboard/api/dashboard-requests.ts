import "server-only";

import type { DashboardQueryDto } from "@pms/shared-types";

import { getAuthorized } from "@/api/authorized-requests";

export function fetchDashboard(accessToken: string, { from, to }: DashboardQueryDto) {
  return getAuthorized(`dashboards/me?${new URLSearchParams({ from, to })}`, accessToken);
}
