import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/molecules/page-header";
import { PIP_PLAN_TITLE } from "@/constants/listing-pages";
import { PlanPageFrame } from "@/features/pip/components/plan-page-frame";
import { PlanSkeleton } from "@/features/pip/components/plan-skeleton";

import { PlanContent, type PlanContentProps } from "./plan-content";

export const metadata: Metadata = { title: PIP_PLAN_TITLE };

export default function PlanPage({ params }: PlanContentProps) {
  return (
    <PlanPageFrame>
      <PageHeader title={PIP_PLAN_TITLE} />
      <Suspense fallback={<PlanSkeleton />}>
        <PlanContent params={params} />
      </Suspense>
    </PlanPageFrame>
  );
}
