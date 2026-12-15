import { PageFrame } from "@/components/templates/page-frame";
import { ResultHeaderSkeleton, ResultSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

export default function ResultLoading() {
  return (
    <PageFrame>
      <ResultHeaderSkeleton />
      <ResultSkeleton />
    </PageFrame>
  );
}
