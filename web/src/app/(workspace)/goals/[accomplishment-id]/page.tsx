import type { Metadata } from "next";
import { Suspense } from "react";

import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { GOALS_PAGE } from "@/constants/listing-pages";
import { GoalRecordSkeleton } from "@/features/position-goals/components/goals-skeleton";

import { GoalsDescription } from "../goals-description";
import { RecordContent, type RecordContentProps } from "./record-content";

export const metadata: Metadata = { title: GOALS_PAGE.title };

export default function AccomplishmentPage({ params }: RecordContentProps) {
  return (
    <PageFrame>
      <PageHeader
        title={GOALS_PAGE.title}
        description={
          <Suspense fallback={<InlineSkeleton className="w-96 max-w-full" />}>
            <GoalsDescription />
          </Suspense>
        }
      />
      <Suspense fallback={<GoalRecordSkeleton />}>
        <RecordContent params={params} />
      </Suspense>
    </PageFrame>
  );
}
