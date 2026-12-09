import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/molecules/page-header";
import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { NoticeSkeleton } from "@/features/employee-files/components/notice-skeleton";

import { NOTICE_PAGE_TITLE } from "@/features/employee-files/services/employee-names";

import { NoticeContent, type NoticeContentProps } from "./notice-content";

export const metadata: Metadata = { title: NOTICE_PAGE_TITLE };

export default function NoticePage({ params }: NoticeContentProps) {
  return (
    <FilesPageFrame>
      <PageHeader title={NOTICE_PAGE_TITLE} />
      <Suspense fallback={<NoticeSkeleton />}>
        <NoticeContent params={params} />
      </Suspense>
    </FilesPageFrame>
  );
}
