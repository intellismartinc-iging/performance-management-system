import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { PageFrame } from "@/components/templates/page-frame";
import { RESULT_TITLE } from "@/constants/listing-pages";
import { ResultSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

export default function ResultLoading() {
  return (
    <PageFrame>
      <PageHeader title={RESULT_TITLE} description={<InlineSkeleton className="w-72 max-w-full" />} />
      <ResultSkeleton />
    </PageFrame>
  );
}
