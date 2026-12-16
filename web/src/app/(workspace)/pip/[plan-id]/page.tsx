import type { Metadata } from "next";
import { Suspense } from "react";

import { PIP_PLAN_TITLE } from "@/constants/listing-pages";
import { PlanSkeleton } from "@/features/pip/components/plan-skeleton";

import { PlanContent, type PlanContentProps } from "./plan-content";

export const metadata: Metadata = { title: PIP_PLAN_TITLE };

export default function PlanPage({ params }: PlanContentProps) {
  return (
    <Suspense fallback={<PlanSkeleton />}>
      <PlanContent params={params} />
    </Suspense>
  );
}
