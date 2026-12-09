import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { CYCLE_DETAILS_TITLE } from "@/constants/listing-pages";
import { CycleDetailsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

export default function CycleDetailsLoading() {
  return (
    <PageFrame>
      <PageHeader title={CYCLE_DETAILS_TITLE} />
      <CycleDetailsSkeleton />
    </PageFrame>
  );
}
