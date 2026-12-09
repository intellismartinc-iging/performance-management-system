import type { Metadata } from "next";
import { Suspense } from "react";

import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { NoticeFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";

import { EditNoticeContent, type EditNoticeContentProps } from "./edit-notice-content";

export const metadata: Metadata = { title: "Edit Notice to Explain" };

export default function Page({ params }: EditNoticeContentProps) {
  return (
    <FilesPageFrame>
      <Suspense fallback={<NoticeFormSkeleton isEdit />}>
        <EditNoticeContent params={params} />
      </Suspense>
    </FilesPageFrame>
  );
}
