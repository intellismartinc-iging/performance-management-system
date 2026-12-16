import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFrame } from "@/components/templates/page-frame";
import { RESULT_TITLE } from "@/constants/listing-pages";
import { ResultHeaderSkeleton, ResultSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

import { ResultContent, type ResultContentProps } from "./result-content";

export const metadata: Metadata = { title: RESULT_TITLE };

export default function ResultPage({ params, searchParams }: ResultContentProps) {
  return (
    <PageFrame>
      <Suspense
        fallback={
          <>
            <ResultHeaderSkeleton />
            <ResultSkeleton />
          </>
        }
      >
        <ResultContent params={params} searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}
