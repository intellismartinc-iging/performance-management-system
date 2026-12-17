import type { ReactNode } from "react";

import { BackLink } from "@/components/molecules/back-link";
import { PageHeader } from "@/components/molecules/page-header";
import { CYCLE_DETAILS_TITLE } from "@/constants/listing-pages";

/** The way back, the heading of the page, and the actions of a cycle. A notice or a skeleton draws it with none. */
export function CycleDetailsHeader({ actions }: { actions?: ReactNode }) {
  return (
    <div data-slot="record-header" className="min-w-0 pinned:shrink-0">
      <div className="grid min-w-0 gap-1 border-b border-border px-pms-gutter py-3">
        <BackLink href="/review-cycles" label="Back to Cycles" />
        <PageHeader
          title={CYCLE_DETAILS_TITLE}
          description="Configure position-based performance indicators, behavioral assessments, and the assessment sequence."
          actions={actions}
        />
      </div>
    </div>
  );
}
