import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { RESULTS_PAGE } from "@/constants/listing-pages";
import { ResultsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";

export default function ResultsLoading() {
  return (
    <ListingPageTemplate title={RESULTS_PAGE.title} description={RESULTS_PAGE.description}>
      <ResultsSkeleton />
    </ListingPageTemplate>
  );
}
