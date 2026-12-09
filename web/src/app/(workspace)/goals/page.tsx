import type { Metadata } from "next";
import { Suspense } from "react";

import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { GOALS_PAGE } from "@/constants/listing-pages";
import { GoalsSkeleton } from "@/features/position-goals/components/goals-skeleton";

import { GoalsContent } from "./goals-content";
import { GoalsDescription } from "./goals-description";

export const metadata: Metadata = { title: GOALS_PAGE.title };

export default function GoalsPage({ searchParams }: { searchParams?: Promise<{ record?: string | string[] }> }) {
  return (
    <ListingPageTemplate
      title={GOALS_PAGE.title}
      description={
        <Suspense fallback={<InlineSkeleton className="w-96 max-w-full" />}>
          <GoalsDescription />
        </Suspense>
      }
    >
      <Suspense fallback={<GoalsSkeleton />}>
        <GoalsContent searchParams={searchParams} />
      </Suspense>
    </ListingPageTemplate>
  );
}
