import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { NoticeFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";

export default function EditNoticeLoading() {
  return (
    <FilesPageFrame>
      <NoticeFormSkeleton isEdit />
    </FilesPageFrame>
  );
}
