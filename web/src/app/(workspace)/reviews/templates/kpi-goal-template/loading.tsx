import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { KPI_TEMPLATES_PAGE } from "@/constants/listing-pages";
import { GoalTemplateListSkeleton } from "@/features/review-templates/components/template-list-skeletons";

/** The list only: a template, its form, and its details have their own loading states below. */
export default function KpiGoalTemplatesLoading() {
  return (
    <ListingPageTemplate title={KPI_TEMPLATES_PAGE.title} description={KPI_TEMPLATES_PAGE.description} actions={<HeaderActionSkeleton roles={["hr"]} width="w-40" />}>
      <GoalTemplateListSkeleton />
    </ListingPageTemplate>
  );
}
