import { ChevronLeftIcon } from "lucide-react";
import type { ReactNode } from "react";

import { FieldSkeleton } from "@/components/molecules/field-skeleton";
import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { TableCard } from "@/components/molecules/table-card";
import { DataTableSkeleton } from "@/components/organisms/data-table-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ENROLL_PAIR, ENROLL_TEXT, PLAN_DETAILS, WEEK_PAIRS, WEEK_TEXTS } from "@/features/pip/components/pip-form-fields";
import {
  PIP_BACK_LINK_CLASS,
  PIP_FORM_BODY_CLASS,
  PIP_FORM_CARD_CLASS,
  PIP_FORM_HEAD_CLASS,
  PIP_FORM_PAGE_CLASS,
} from "@/features/pip/components/pip-form-page";

interface PipFormSkeletonProps {
  title: string;
  description: ReactNode;
  backLabel: string;
  /** The width of the main button, from its words (measured at 1440 px). */
  actionWidth: string;
  children: ReactNode;
}

/** The loading state of `PipFormPage`: the same boxes, the real words, and the place of the main button. */
function PipFormSkeleton({ title, description, backLabel, actionWidth, children }: PipFormSkeletonProps) {
  return (
    <SkeletonRegion label={`Loading ${title}`} className={PIP_FORM_PAGE_CLASS}>
      <div className={PIP_FORM_HEAD_CLASS}>
        <span className={buttonVariants({ variant: "ghost", className: PIP_BACK_LINK_CLASS })}>
          <ChevronLeftIcon aria-hidden="true" />
          {backLabel}
        </span>
        <PageHeader
          title={title}
          description={description}
          actions={<Skeleton aria-hidden="true" data-slot="skeleton-action" className={`h-pms-touch rounded-pms-control ${actionWidth}`} />}
        />
      </div>
      <div className={PIP_FORM_BODY_CLASS}>{children}</div>
    </SkeletonRegion>
  );
}

/** The week fields of `PlanningWeekFields`: two columns of short fields, then the long texts. */
function WeekFieldsSkeleton() {
  return (
    <div className="grid gap-5 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {WEEK_PAIRS.map((field) => (
          <FieldSkeleton key={field.label} field={field} />
        ))}
      </div>
      {WEEK_TEXTS.map((field) => (
        <FieldSkeleton key={field.label} field={field} />
      ))}
    </div>
  );
}

export function EnrollSkeleton() {
  return (
    <PipFormSkeleton
      title="Manual PIP Enrollment"
      description="Document the need, then declare a weekly improvement plan."
      backLabel="Back to PIP"
      actionWidth="w-31.5"
    >
      <div className={PIP_FORM_CARD_CLASS}>
        <h2 className="text-pms-card-title">General Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {ENROLL_PAIR.map((field) => (
            <FieldSkeleton key={field.label} field={field} />
          ))}
        </div>
        {ENROLL_TEXT.map((field) => (
          <FieldSkeleton key={field.label} field={field} />
        ))}
      </div>
    </PipFormSkeleton>
  );
}

/** The planning page: plan details, the coverage of the failed indicators, one weekly section, and the add button. */
export function PlanningSkeleton() {
  return (
    <PipFormSkeleton
      title="PIP Planning"
      description={
        <>
          <InlineSkeleton className="w-28" /> · Declare one measured focus per weekly section.
        </>
      }
      backLabel="Back to Plan"
      actionWidth="w-40"
    >
      <div className="grid min-w-0 gap-5">
        <section className={PIP_FORM_CARD_CLASS}>
          <h2 className="text-pms-card-title">Plan Details</h2>
          {PLAN_DETAILS.map((field) => (
            <FieldSkeleton key={field.label} field={field} />
          ))}
        </section>
        <section className="grid gap-4 rounded-pms-card border border-border bg-card p-4">
          <h3 className="text-pms-section-title">Failed KPI Coverage</h3>
          <p className="text-pms-label text-muted-foreground">Map each failed indicator to a weekly section or record a reason for excluding it.</p>
          <TableCard>
            <DataTableSkeleton headings={["Failed Indicator", "Evaluation", "Coverage", "Action"]} rows={2} />
          </TableCard>
        </section>
        <div className="min-w-0 rounded-pms-card border border-border bg-card">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:px-5">
            <span className="min-h-pms-touch px-1 py-2 text-pms-card-title">Week 1</span>
            <Skeleton aria-hidden="true" className="h-pms-touch w-36 rounded-pms-control" />
          </div>
          <div className="border-t border-border">
            <WeekFieldsSkeleton />
          </div>
        </div>
        <Skeleton aria-hidden="true" className="h-pms-touch w-full rounded-pms-control" />
      </div>
    </PipFormSkeleton>
  );
}

/** The add page: one card for the new week, with the same fields as a week of the planning page. */
export function AddWeekSkeleton() {
  return (
    <PipFormSkeleton
      title="Add Weekly Section"
      description={
        <>
          <InlineSkeleton className="w-28" /> · Existing assessments will be retained.
        </>
      }
      backLabel="Back to Plan"
      actionWidth="w-40"
    >
      <div className="grid gap-4">
        <section className="min-w-0 rounded-pms-card border border-border bg-card">
          <h2 className="border-b border-border p-5 text-pms-card-title">
            Week <InlineSkeleton className="w-4" />
          </h2>
          <WeekFieldsSkeleton />
        </section>
      </div>
    </PipFormSkeleton>
  );
}
