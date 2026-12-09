import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { JournalFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";

export default function NewJournalEntryLoading() {
  return (
    <FilesPageFrame>
      <JournalFormSkeleton />
    </FilesPageFrame>
  );
}
