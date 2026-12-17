import type { Metadata } from "next";
import { Suspense } from "react";

import { CYCLE_DETAILS_TITLE } from "@/constants/listing-pages";
import { CycleDetailsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

import { DetailsContent, type DetailsContentProps } from "./details-content";

export const metadata: Metadata = { title: CYCLE_DETAILS_TITLE };

export default function CycleDetailsPage({ params, searchParams }: DetailsContentProps) {
  return (
    <Suspense fallback={<CycleDetailsSkeleton />}>
      <DetailsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
