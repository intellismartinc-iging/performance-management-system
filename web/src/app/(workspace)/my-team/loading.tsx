import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { MY_TEAM_PAGE } from "@/constants/listing-pages";
import { EmployeeTeamListSkeleton } from "@/features/employees/components/employee-team-list-skeleton";

/** The route shows the real heading at once, and the shape of the list under it: the page shows the same while its data loads. */
export default function MyTeamLoading() {
  return (
    <ListingPageTemplate title={MY_TEAM_PAGE.title} description={MY_TEAM_PAGE.description}>
      <EmployeeTeamListSkeleton />
    </ListingPageTemplate>
  );
}
