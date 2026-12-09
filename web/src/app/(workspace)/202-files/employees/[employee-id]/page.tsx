import type { Metadata } from "next";
import { Suspense } from "react";

import { EmployeeFileSkeleton } from "@/features/employee-files/components/employee-file-skeleton";
import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";

import { EmployeeFileContent, type EmployeeFileContentProps } from "./employee-file-content";

export const metadata: Metadata = { title: "202 Files" };

export default function EmployeeFilePage({ params, searchParams }: EmployeeFileContentProps) {
  return (
    <FilesPageFrame>
      <Suspense fallback={<EmployeeFileSkeleton />}>
        <EmployeeFileContent params={params} searchParams={searchParams} />
      </Suspense>
    </FilesPageFrame>
  );
}
