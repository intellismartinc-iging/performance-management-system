import type { Metadata } from "next";
import { Suspense } from "react";

import { PIP_PAGE } from "@/constants/listing-pages";

import { PipContent } from "../pip-content";
import PipLoading from "./loading";

export const metadata: Metadata = { title: PIP_PAGE.title };

export default function PipPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<PipLoading />}>
      <PipContent searchParams={searchParams} />
    </Suspense>
  );
}
