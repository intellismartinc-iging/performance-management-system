import type { Metadata } from "next";
import { Suspense } from "react";

import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { NoticeFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";

import { NewNoticeContent, type NewNoticeContentProps } from "./new-notice-content";

export const metadata: Metadata = { title: "New Notice to Explain" };

export default function Page({ params }: NewNoticeContentProps) {
  return (
    <FilesPageFrame>
      <Suspense fallback={<NoticeFormSkeleton />}>
        <NewNoticeContent params={params} />
      </Suspense>
    </FilesPageFrame>
  );
}
