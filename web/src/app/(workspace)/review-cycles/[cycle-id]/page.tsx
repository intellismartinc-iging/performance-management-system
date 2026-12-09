import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { CYCLE_DETAILS_TITLE } from "@/constants/listing-pages";
import { CycleDetailsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

import { DetailsContent, type DetailsContentProps } from "./details-content";

export const metadata: Metadata = { title: CYCLE_DETAILS_TITLE };

export default function CycleDetailsPage({ params, searchParams }: DetailsContentProps) {
  return (
    <PageFrame>
      <PageHeader title={CYCLE_DETAILS_TITLE} />
      <Suspense fallback={<CycleDetailsSkeleton />}>
        <DetailsContent params={params} searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}
