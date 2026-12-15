import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { FILES_PAGE } from "@/constants/listing-pages";
import { FilesSkeleton } from "@/features/employee-files/components/files-skeleton";

import { FilesContent, type FilesContentProps } from "../files-content";

export const metadata: Metadata = { title: FILES_PAGE.title };

export default function EmployeeFilesPage({ searchParams }: FilesContentProps) {
  return (
    <ListingPageTemplate title={FILES_PAGE.title} description={FILES_PAGE.description}>
      <Suspense fallback={<FilesSkeleton />}>
        <FilesContent searchParams={searchParams} />
      </Suspense>
    </ListingPageTemplate>
  );
}
