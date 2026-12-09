import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { BEHAVIORAL_TEMPLATES_PAGE } from "@/constants/listing-pages";
import { BehavioralTemplateListSkeleton } from "@/features/review-templates/components/template-list-skeletons";

/** The list only: a template, its form, and its details have their own loading states below. */
export default function BehavioralTemplatesLoading() {
  return (
    <ListingPageTemplate title={BEHAVIORAL_TEMPLATES_PAGE.title} description={BEHAVIORAL_TEMPLATES_PAGE.description} actions={<HeaderActionSkeleton roles={["hr"]} width="w-40" />}>
      <BehavioralTemplateListSkeleton />
    </ListingPageTemplate>
  );
}
