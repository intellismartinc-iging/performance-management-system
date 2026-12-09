import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { EMPLOYEES_PAGE } from "@/constants/listing-pages";
import { EmployeeListSkeleton } from "@/features/employees/components/employee-list-skeleton";

/** The route shows the real heading at once, and the shape of the list under it: the page shows the same while its data loads. */
export default function EmployeesLoading() {
  return (
    <ListingPageTemplate
      title={EMPLOYEES_PAGE.title}
      description={EMPLOYEES_PAGE.description}
      actions={<HeaderActionSkeleton roles={["hr"]} width="w-41" />}
    >
      <EmployeeListSkeleton />
    </ListingPageTemplate>
  );
}
