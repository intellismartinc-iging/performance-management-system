import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { GOALS_PAGE } from "@/constants/listing-pages";
import { GoalsSkeleton } from "@/features/position-goals/components/goals-skeleton";

/** The route shows the real heading at once and the shape of the lists (or of the own report) under it. */
export default function GoalsLoading() {
  return (
    <ListingPageTemplate title={GOALS_PAGE.title} description={<InlineSkeleton className="w-96 max-w-full" />}>
      <GoalsSkeleton />
    </ListingPageTemplate>
  );
}
