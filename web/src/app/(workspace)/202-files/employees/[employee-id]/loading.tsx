import { EmployeeFileSkeleton } from "@/features/employee-files/components/employee-file-skeleton";
import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";

/** The file of one employee. The page shows the same skeleton while its data loads. */
export default function EmployeeFileLoading() {
  return (
    <FilesPageFrame>
      <EmployeeFileSkeleton />
    </FilesPageFrame>
  );
}
