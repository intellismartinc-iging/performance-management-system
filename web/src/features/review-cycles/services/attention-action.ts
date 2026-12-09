"use server";

import { getCycleAttention } from "./attention-reader";

export async function loadCycleAttention() {
  return getCycleAttention();
}
