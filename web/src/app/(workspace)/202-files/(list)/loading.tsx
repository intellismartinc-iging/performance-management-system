import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { FILES_PAGE } from "@/constants/listing-pages";
import { FilesSkeleton } from "@/features/employee-files/components/files-skeleton";

/** The list of 202 Files only: the pages of one employee and one notice keep the default loading state. */
export default function FilesLoading() {
  return (
    <ListingPageTemplate title={FILES_PAGE.title} description={FILES_PAGE.description}>
      <FilesSkeleton />
    </ListingPageTemplate>
  );
}
