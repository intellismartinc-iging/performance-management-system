import type { Metadata } from "next";
import { Suspense } from "react";

import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { RESULT_TITLE } from "@/constants/listing-pages";
import { ResultSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

import { ResultContent, type ResultContentProps } from "./result-content";

export const metadata: Metadata = { title: RESULT_TITLE };

export default function ResultPage({ params, searchParams }: ResultContentProps) {
  return (
    <PageFrame>
      <Suspense
        fallback={
          <>
            <PageHeader title={RESULT_TITLE} description={<InlineSkeleton className="w-72 max-w-full" />} />
            <ResultSkeleton />
          </>
        }
      >
        <ResultContent params={params} searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}
