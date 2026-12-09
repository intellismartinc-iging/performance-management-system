import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { PIP_PAGE } from "@/constants/listing-pages";
import { PipListSkeleton } from "@/features/pip/components/pip-list-skeleton";

/**
 * The PIP list only: a plan, and the enrollment form, keep the default loading state. The page uses
 * this as the fallback of its `Suspense` too, because `PipContent` draws the heading itself.
 */
export default function PipLoading() {
  return (
    <ListingPageTemplate
      title={PIP_PAGE.title}
      description={PIP_PAGE.description}
      actions={<HeaderActionSkeleton roles={["hr", "manager"]} width="w-44" />}
    >
      <PipListSkeleton />
    </ListingPageTemplate>
  );
}
