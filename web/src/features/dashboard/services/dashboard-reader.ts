import "server-only";

import { dashboardDtoSchema, type DashboardDto, type DashboardQueryDto } from "@pms/shared-types";

import { fetchDashboard } from "@/features/dashboard/api/dashboard-requests";
import { readApi, type ApiReadResult } from "@/services/api-read";

export function getDashboard(period: DashboardQueryDto): Promise<ApiReadResult<DashboardDto>> {
  return readApi((accessToken) => fetchDashboard(accessToken, period), dashboardDtoSchema);
}
