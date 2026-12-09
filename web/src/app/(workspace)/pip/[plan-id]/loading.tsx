import { PageHeader } from "@/components/molecules/page-header";
import { PIP_PLAN_TITLE } from "@/constants/listing-pages";
import { PlanPageFrame } from "@/features/pip/components/plan-page-frame";
import { PlanSkeleton } from "@/features/pip/components/plan-skeleton";

/** One plan. The page shows the same skeleton while its data loads. */
export default function PlanLoading() {
  return (
    <PlanPageFrame>
      <PageHeader title={PIP_PLAN_TITLE} />
      <PlanSkeleton />
    </PlanPageFrame>
  );
}
