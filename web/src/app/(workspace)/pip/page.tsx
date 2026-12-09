import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingPageTemplate } from "@/components/templates/listing-page-template";

import { PipContent } from "./pip-content";

const title = "Performance Improvement Plan";
const description = "Weekly improvement goals, progress and assessments.";

export const metadata: Metadata = { title };

export default function PipPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={
      <ListingPageTemplate title={title} description={description}>
        <p role="status" className="text-pms-body text-muted-foreground">Loading the plans.</p>
      </ListingPageTemplate>
    }>
      <PipContent searchParams={searchParams} />
    </Suspense>
  );
}
