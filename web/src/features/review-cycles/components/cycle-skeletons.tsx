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
import { TableCard } from "@/components/molecules/table-card";
import { TabsSkeleton } from "@/components/molecules/tabs-skeleton";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { ToolbarTableSkeleton } from "@/components/organisms/toolbar-table-skeleton";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { CYCLE_STATUS_LABELS } from "@/constants/domain-labels";
import { RESULT_TITLE } from "@/constants/listing-pages";
import { PINNED_BODY_CLASS, PINNED_STACK_CLASS } from "@/constants/pinned-layout";
import { FactsSkeleton } from "@/features/review-cycles/components/review-details-skeleton";
import { CYCLE_READERS } from "@/features/review-cycles/services/result-reader-choices";

const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
/** The headings of the register and of the results. A test keeps them equal to the real tables. */
const REGISTER_HEADINGS = ["Cycle Name", "Review Type", "Review Period", "Participants", "Progress", "Deadline", "Status"] as const;
const RESULT_HEADINGS = ["Employee", "Review Cycle", "Goals", "Behavioral", "Overall Rating", "Action"] as const;
const STEPS = ["Cycle Details", "Select Participants", "Evaluation Setup", "Assessment Workflow", "Review & Launch"] as const;
/** The sections of the first step, with the words of the real form. A test keeps them equal to `CycleDetailsForm`. */
const COMPONENT_LABELS = ["Goals Performance", "Behavioral Performance"] as const;
const COMPONENTS_NOTE = "What this cycle measures. Both count half each; one alone counts in full.";
const VISIBILITY_NOTE =
  "Employees and managers read the results and reviews after the release. Reviewers of a later stage read earlier answers while the cycle runs. HR administrators always can.";
const PERIOD_NOTE = "The period of employee performance being evaluated.";
const SCHEDULE_NOTE =
  "The first stage opens on the assessment start date. Employees report their results by the accomplishment deadline, after the evaluation period. Managers verify them by the verification deadline, and a cycle with goals gives the manager assessment a later deadline. Dates are in Asia/Manila time.";
/** The terms of the overview tab. A test keeps them equal to `CycleOverview`. */
const OVERVIEW_TERMS = ["Components", "Cycle Start", "Submission Deadline", "Accomplishment Deadline", "Verification Deadline", "Results", "Anonymous Minimum"] as const;
const DETAIL_TABS = ["Overview", "Participants", "Progress", "Results", "History"] as const;
const RESULT_METRICS = ["Overall Performance Rating", "Goals Performance", "Behavioral Performance"] as const;
const RESULT_CARDS = [
  { title: "Goals Performance", icon: TargetIcon },
  { title: "Behavioral Performance Ratings", icon: TargetIcon },
  { title: "Overall Performance Summary", icon: ScaleIcon },
] as const;

/** The register of cycles: tabs, a search with three filters, the table with its sort heading, and a pager. */
export function CycleRegisterSkeleton() {
  return (
    <SkeletonRegion label="Loading the review cycles" className={`grid min-w-0 gap-4 ${PINNED_STACK_CLASS}`}>
      <TabsSkeleton labels={["All Cycles", CYCLE_STATUS_LABELS.draft, CYCLE_STATUS_LABELS.active, CYCLE_STATUS_LABELS.completed]} />
      <div aria-hidden="true" className={PINNED_BODY_CLASS}>
        <ToolbarTableSkeleton labels={["All Statuses", "All types", "All periods"]} headings={REGISTER_HEADINGS} hasSort hasPills />
      </div>
    </SkeletonRegion>
  );
}

const DATE_LABELS = [
  "Evaluation Period Start",
  "Evaluation Period End",
  "Assessment Start Date",
  "Employee Accomplishment Deadline (optional)",
  "Manager Verification Deadline",
] as const;

function WizardSection({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <FieldSet className="min-w-0 gap-4">
      <FieldLegend data-slot="skeleton-legend" className="text-pms-section-title">{title}</FieldLegend>
      {note && <FieldDescription>{note}</FieldDescription>}
      {children}
    </FieldSet>
  );
}

/** The checkboxes of a section: a box and the real words. */
function CheckSkeletons({ labels }: { labels: readonly string[] }) {
  return (
    <div className="flex flex-wrap gap-4">
      {labels.map((label) => (
        <label key={label} className="flex min-h-pms-touch items-center gap-2 text-pms-body">
          <Skeleton className="size-4 rounded-sm" />
          {label}
        </label>
      ))}
    </div>
  );
}

/** The wizard of a cycle: the way back, the header, the five steps, the first step, and the buttons. */
export function CycleWizardSkeleton({ isEdit = false }: { isEdit?: boolean }) {
  return (
    <SkeletonRegion label="Loading the cycle form" className="mx-auto grid w-full min-w-0 max-w-pms-dashboard gap-pms-section px-pms-gutter">
      <BackLinkPlaceholder label="Back to Cycles" />
      <PageHeader
        title={isEdit ? "Edit Review Cycle" : "Create Review Cycle"}
        description="Configure position-based performance indicators, behavioral assessments, and the assessment sequence."
      />
      <ol aria-hidden="true" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STEPS.map((step) => (
          <li key={step} className="flex min-w-0 items-center gap-2">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <span className="text-pms-label">{step}</span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="grid min-w-0 gap-pms-section">
        <WizardSection title="Basic Information">
          <div className="grid min-w-0 gap-4 md:grid-cols-2">
            <FieldSkeleton field={{ label: "Cycle Name", kind: "input" }} />
            <FieldSkeleton field={{ label: "Review Type", kind: "select" }} />
          </div>
          <FieldSkeleton field={{ label: "Description (optional)", kind: "textarea" }} />
        </WizardSection>
        <WizardSection title="Components" note={COMPONENTS_NOTE}>
          <CheckSkeletons labels={COMPONENT_LABELS} />
          <p className="text-pms-body">
            <InlineSkeleton className="w-64" />
          </p>
        </WizardSection>
        <WizardSection title="Result Visibility" note={VISIBILITY_NOTE}>
          <CheckSkeletons labels={CYCLE_READERS.map((reader) => reader.label)} />
        </WizardSection>
        <WizardSection title="Evaluation Period" note={PERIOD_NOTE}>
          <div className="grid min-w-0 gap-4 md:grid-cols-2">
            {DATE_LABELS.slice(0, 2).map((label) => <FieldSkeleton key={label} field={{ label, kind: "date" }} />)}
          </div>
        </WizardSection>
        <WizardSection title="Assessment Schedule" note={SCHEDULE_NOTE}>
          <div className="grid min-w-0 gap-4 md:grid-cols-2">
            {DATE_LABELS.slice(2).map((label) => <FieldSkeleton key={label} field={{ label, kind: "date" }} />)}
          </div>
        </WizardSection>
      </div>
      <div aria-hidden="true" className="flex flex-wrap justify-end gap-2">
        <Skeleton data-slot="skeleton-action" className="h-pms-touch w-32 rounded-pms-control" />
      </div>
    </SkeletonRegion>
  );
}

/** One cycle past its draft: its card with the actions, the tabs, and the overview. */
export function CycleDetailsSkeleton() {
  return (
    <SkeletonRegion label="Loading the cycle" className="grid min-w-0 gap-4">
      <section aria-hidden="true" className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-pms-card border border-border bg-card p-4">
        <div className="grid min-w-0 gap-1">
          <Skeleton className="h-[1lh] w-64 text-pms-section-title" />
          <Skeleton className="h-[1lh] w-80 max-w-full text-pms-label" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-6 w-20 rounded-pms-tag" />
          <Skeleton className="h-pms-touch w-36 rounded-pms-control" />
        </div>
      </section>
      <TabsSkeleton labels={DETAIL_TABS} />
      <section aria-hidden="true" className={CARD}>
        <DefinitionGrid columns={3} items={OVERVIEW_TERMS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
      </section>
    </SkeletonRegion>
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
