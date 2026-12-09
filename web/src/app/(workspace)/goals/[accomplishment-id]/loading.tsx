import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { GOALS_PAGE } from "@/constants/listing-pages";
import { GoalRecordSkeleton } from "@/features/position-goals/components/goals-skeleton";

export default function GoalReportLoading() {
  return (
    <PageFrame>
      <PageHeader title={GOALS_PAGE.title} description={<InlineSkeleton className="w-96 max-w-full" />} />
      <GoalRecordSkeleton />
    </PageFrame>
  );
}
