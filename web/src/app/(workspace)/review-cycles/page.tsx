import type { Metadata } from "next";
import { Suspense } from "react";

import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { CYCLES_PAGE } from "@/constants/listing-pages";
import { PINNED_STACK_CLASS } from "@/constants/pinned-layout";
import { CycleRegisterSkeleton } from "@/features/review-cycles/components/cycle-skeletons";
import { ReviewCycleSavedNotice } from "@/features/review-cycles/components/review-cycle-saved-notice";
import { ReviewCyclesContent } from "@/features/review-cycles/components/review-cycles-content";
import { getReviewCycles } from "@/features/review-cycles/services/review-cycle-reader";

import { CreateCycleAction } from "./create-cycle-action";

export const metadata: Metadata = { title: CYCLES_PAGE.title };

interface ReviewCyclesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function ReviewCycles({ searchParams }: ReviewCyclesPageProps) {
  const [result, params] = await Promise.all([getReviewCycles(), searchParams]);

  return (
    <div className={`grid min-w-0 gap-4 ${PINNED_STACK_CLASS}`}>
      <ReviewCycleSavedNotice saved={params.saved} />
      <ReviewCyclesContent result={result} />
    </div>
  );
}

export default function ReviewCyclesPage({ searchParams }: ReviewCyclesPageProps) {
  return (
    <ListingPageTemplate
      title={CYCLES_PAGE.title}
      description={CYCLES_PAGE.description}
      hasTabs
      actions={
        <Suspense fallback={<HeaderActionSkeleton roles={["hr"]} width="w-34" />}>
          <CreateCycleAction />
        </Suspense>
      }
    >
      <Suspense fallback={<CycleRegisterSkeleton />}>
        <ReviewCycles searchParams={searchParams} />
      </Suspense>
    </ListingPageTemplate>
  );
}
