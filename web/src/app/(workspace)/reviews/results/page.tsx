import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { RESULTS_BACK, RESULTS_PAGE } from "@/constants/listing-pages";
import { ResultsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

import { ResultsContent } from "./results-content";

export const metadata: Metadata = { title: RESULTS_PAGE.title };

export default function ResultsPage() {
  return (
    <ListingPageTemplate title={RESULTS_PAGE.title} description={RESULTS_PAGE.description} back={RESULTS_BACK}>
      <Suspense fallback={<ResultsSkeleton />}>
        <ResultsContent />
      </Suspense>
    </ListingPageTemplate>
  );
}
