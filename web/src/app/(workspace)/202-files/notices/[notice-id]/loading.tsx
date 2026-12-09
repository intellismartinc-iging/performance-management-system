import { PageHeader } from "@/components/molecules/page-header";
import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { NoticeSkeleton } from "@/features/employee-files/components/notice-skeleton";

import { NOTICE_PAGE_TITLE } from "@/features/employee-files/services/employee-names";

export default function NoticeLoading() {
  return (
    <FilesPageFrame>
      <PageHeader title={NOTICE_PAGE_TITLE} />
      <NoticeSkeleton />
    </FilesPageFrame>
  );
}
