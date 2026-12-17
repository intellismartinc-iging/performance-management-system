"use client";


import { ScaleIcon, TargetIcon } from "lucide-react";

import { BackLinkPlaceholder } from "@/components/molecules/back-link";
import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { FieldSkeleton } from "@/components/molecules/field-skeleton";
import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { MetricCardSkeleton } from "@/components/molecules/metric-card";
import { PageHeader } from "@/components/molecules/page-header";
import { SectionCard } from "@/components/molecules/section-card";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { StepCard } from "@/components/molecules/step-card";
import { TableCard } from "@/components/molecules/table-card";
import { TabsSkeleton } from "@/components/molecules/tabs-skeleton";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { ToolbarTableSkeleton } from "@/components/organisms/toolbar-table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { RESULT_TITLE } from "@/constants/listing-pages";
import { PINNED_BODY_CLASS, PINNED_STACK_CLASS } from "@/constants/pinned-layout";
import { CycleDetailsHeader } from "@/features/review-cycles/components/cycle-details-header";
import { FactsSkeleton } from "@/features/review-cycles/components/review-details-skeleton";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import { WIZARD_STEPS, WIZARD_STEP_NAMES } from "@/features/review-cycles/services/wizard-steps";

const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
/** The headings of the register and of the results. A test keeps them equal to the real tables. */
const REGISTER_HEADINGS = ["Cycle Name", "Review Type", "Review Period", "Participants", "Progress", "Deadline", "Status"] as const;
const RESULT_HEADINGS = ["Employee", "Review Cycle", "Goals", "Behavioral", "Overall Rating", "Action"] as const;
/** The terms of the overview tab. A test keeps them equal to `CycleOverview`. */
const OVERVIEW_TERMS = [
  "Evaluation Start Date",
  "Evaluation End Date",
  "Assessment Start Date",
  "Final Submission Deadline",
  "Components",
  "Accomplishment Deadline",
  "Verification Deadline",
  "Results",
  "Anonymous Minimum",
  "Description",
] as const;
const DETAIL_TABS = ["Overview", "Reviewees", "Progress", "Results", "History"] as const;
const RESULT_METRICS = ["Overall Performance Rating", "Goals Performance", "Behavioral Performance"] as const;
const RESULT_CARDS = [
  { title: "Goals Performance", icon: TargetIcon },
  { title: "Behavioral Performance Ratings", icon: TargetIcon },
  { title: "Overall Performance Summary", icon: ScaleIcon },
] as const;

/** The register of cycles: a search with three filters, the table with its sort headings, and a pager. */
export function CycleRegisterSkeleton() {
  return (
    <SkeletonRegion label="Loading the review cycles" className="grid min-w-0 gap-4">
      <ToolbarTableSkeleton labels={["All Review Types", "All Dates", "All Cycle Status"]} headings={REGISTER_HEADINGS} hasSort hasPills density="compact" />
    </SkeletonRegion>
  );
}

/** The wizard of a cycle in its three boxes: the header, the step with its card, and the footer. */
export function CycleWizardSkeleton({ isEdit = false }: { isEdit?: boolean }) {
  const [first] = WIZARD_STEPS;
  return (
    <SkeletonRegion label="Loading the cycle form" className="grid w-full min-w-0 content-start pinned:flex pinned:h-full pinned:flex-col">
      <div data-slot="record-header" className="min-w-0 pinned:shrink-0">
        <div className="grid min-w-0 gap-1 border-b border-border px-pms-gutter pb-3">
          <BackLinkPlaceholder label="Back to Cycles" />
          <PageHeader
            title={isEdit ? "Edit Review Cycle" : "Create Review Cycle"}
            description="Configure position-based performance indicators, behavioral assessments, and the assessment sequence."
          />
        </div>
        <div aria-hidden="true" className="@container px-pms-gutter py-3">
        <ol className="flex gap-2 @4xl:gap-5">
          {WIZARD_STEP_NAMES.map((step) => (
            <li
              key={step}
              className="flex min-h-pms-touch min-w-0 flex-1 items-center justify-center gap-2 rounded-pms-control border border-border px-1 @4xl:justify-start @4xl:px-3"
            >
              <Skeleton className="size-6 shrink-0 rounded-full" />
              <span className="sr-only min-w-0 text-pms-label @4xl:not-sr-only">{step}</span>
            </li>
          ))}
        </ol>
        </div>
      </div>
      <div className={`min-w-0 px-pms-gutter ${PINNED_STACK_CLASS}`}>
        <div className={`grid content-start gap-4 ${PINNED_BODY_CLASS}`}>
          <StepCard step={1} total={WIZARD_STEPS.length} title={first.name} line={first.line} />
          <div aria-hidden="true" className="grid min-w-0 gap-pms-section">
            <WizardSection title="Basic Information">
              <div className="grid min-w-0 gap-4 md:grid-cols-2">
                <FieldSkeleton field={{ label: "Cycle Name", kind: "input", required: true }} />
                <FieldSkeleton field={{ label: "Review Type", kind: "select", required: true }} />
              </div>
              <FieldSkeleton field={{ label: "Description (optional)", kind: "textarea" }} />
            </WizardSection>
            <WizardSection title="Evaluation Period" note="The period of employee performance being evaluated.">
              <div className="grid min-w-0 gap-4 md:grid-cols-2">
                <FieldSkeleton field={{ label: "Evaluation Start Date", kind: "date", required: true }} />
                <FieldSkeleton field={{ label: "Evaluation End Date", kind: "date", required: true }} />
              </div>
            </WizardSection>
            <WizardSection
              title="Assessment Schedule"
              note="The first stage opens on this date. The final deadline comes from the last stage in Step 4. Dates are in Asia/Manila time."
            >
              <div className="grid min-w-0 gap-4 md:grid-cols-2">
                <FieldSkeleton field={{ label: "Assessment Start Date", kind: "date", required: true }} />
              </div>
            </WizardSection>
          </div>
        </div>
      </div>
      <div data-slot="wizard-footer" aria-hidden="true" className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-background px-pms-gutter py-3">
        <Skeleton data-slot="skeleton-action" className="h-pms-touch w-32 rounded-pms-control" />
        <Skeleton data-slot="skeleton-action" className="h-pms-touch w-28 rounded-pms-control" />
      </div>
    </SkeletonRegion>
  );
}

/** One cycle past its draft: the header of the page, the summary card, the tabs, and the overview. */
export function CycleDetailsSkeleton() {
  return (
    <div className="grid w-full min-w-0 content-start">
      <CycleDetailsHeader />
      <SkeletonRegion label="Loading the cycle" className="grid min-w-0 gap-4 px-pms-gutter py-4">
        <section aria-hidden="true" className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-pms-card border border-border bg-card p-4 md:p-5">
          <div className="grid min-w-0 gap-2">
            <Skeleton className="h-[1lh] w-64 max-w-full text-pms-page-title" />
            <Skeleton className="h-[1lh] w-96 max-w-full text-pms-body" />
          </div>
          <div className="grid w-full min-w-0 gap-1.5 md:w-96">
            <Skeleton className="h-[1lh] w-full text-pms-section-title" />
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        </section>
        <TabsSkeleton labels={DETAIL_TABS} />
        <section aria-hidden="true" className={CARD}>
          <DefinitionGrid items={OVERVIEW_TERMS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
        </section>
      </SkeletonRegion>
    </div>
  );
}

/** The results that the caller may read: an export, the filters of the cycle and the department, and the table. */
export function ResultsSkeleton() {
  return (
    <SkeletonRegion label="Loading the results" className="grid min-w-0">
      <ToolbarTableSkeleton
        labels={["All Review Cycles", "All Departments"]}
        headings={RESULT_HEADINGS}
        personColumn
        hasPills
        trailing={
          <Skeleton aria-hidden="true" className="h-pms-touch w-35 rounded-pms-control">
            <span className="invisible">Export Results</span>
          </Skeleton>
        }
      />
    </SkeletonRegion>
  );
}

/** The way back and the heading of one result. The page shows them at once, outside the waiting boxes. */
export function ResultHeaderSkeleton() {
  return (
    <div data-slot="record-header" className="grid min-w-0 gap-1">
      <Skeleton data-slot="skeleton-back" aria-hidden="true" className="h-pms-touch w-32 rounded-pms-control" />
      <PageHeader title={RESULT_TITLE} description={<InlineSkeleton className="w-72 max-w-full" />} />
    </div>
  );
}

/** One result: the facts card, the cards of its numbers, and the cards of its evidence, with their real titles. */
export function ResultSkeleton() {
  return (
    <SkeletonRegion label="Loading the result" className="grid min-w-0 gap-4">
      <FactsSkeleton />
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
        {RESULT_METRICS.map((label) => (
          <MetricCardSkeleton key={label} label={label} description />
        ))}
      </div>
      {RESULT_CARDS.map(({ title, icon }) => (
        <SectionCard key={title} title={title} icon={icon}>
          <TableCard>
            <DataTableSkeleton columnCount={4} rows={2} />
          </TableCard>
        </SectionCard>
      ))}
    </SkeletonRegion>
  );
}
