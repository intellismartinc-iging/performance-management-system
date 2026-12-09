import "server-only";

import { cycleAttentionResponseSchema, type CycleAttentionDto } from "@pms/shared-types";

import { fetchCycleAttention } from "@/features/review-cycles/api/review-cycle-requests";
import { readApi, type ApiReadResult } from "@/services/api-read";

export type CycleAttentionItem = Omit<CycleAttentionDto, "problems"> & { blockerCount: number };

export async function getCycleAttention(): Promise<ApiReadResult<CycleAttentionItem[]>> {
  const result = await readApi(fetchCycleAttention, cycleAttentionResponseSchema);
  if (result.kind !== "ok") return result;

  return {
    kind: "ok",
    data: result.data.map(({ problems, ...item }) => ({ ...item, blockerCount: problems.length })),
  };
}
