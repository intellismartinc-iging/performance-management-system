import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { CYCLES_PAGE } from "@/constants/listing-pages";
import { CycleRegisterSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

export default function ReviewCyclesLoading() {
  return (
    <ListingPageTemplate title={CYCLES_PAGE.title} description={CYCLES_PAGE.description} hasTabs actions={<HeaderActionSkeleton roles={["hr"]} width="w-34" />}>
      <CycleRegisterSkeleton />
    </ListingPageTemplate>
  );
}
