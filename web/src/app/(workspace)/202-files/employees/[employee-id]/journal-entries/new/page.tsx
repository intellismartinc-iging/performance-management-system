import type { Metadata } from "next";
import { Suspense } from "react";

import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { JournalFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";

import { NewJournalEntryContent, type NewJournalEntryContentProps } from "./new-journal-entry-content";

export const metadata: Metadata = { title: "New Journal Entry" };

export default function Page({ params }: NewJournalEntryContentProps) {
  return (
    <FilesPageFrame>
      <Suspense fallback={<JournalFormSkeleton />}>
        <NewJournalEntryContent params={params} />
      </Suspense>
    </FilesPageFrame>
  );
}
