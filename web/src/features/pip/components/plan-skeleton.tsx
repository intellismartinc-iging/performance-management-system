import { PageHeader } from "@/components/molecules/page-header";
import { PIP_PLAN_TITLE } from "@/constants/listing-pages";
import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { Skeleton } from "@/components/ui/skeleton";

const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
const FACTS = ["Employee", "Enrollment", "Weekly Sections", "Acknowledgement", "Enrollment Reason"] as const;
const WEEK_FACTS = ["Improvement Goal", "Success Criteria", "Actions and Deliverables", "Manager Support / Resources"] as const;

/** The loading state of one plan: its title and status, its facts, its evidence and weeks. */
export function PlanSkeleton() {
  return (
    <SkeletonRegion label="Loading the plan" className="grid min-w-0 gap-4 px-pms-gutter py-6">
      <PageHeader title={PIP_PLAN_TITLE} />
      <section className={CARD}>
        <h2 className="text-pms-card-title">Plan Overview</h2>
        <DefinitionGrid items={FACTS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
      </section>
      <section className="grid gap-2">
        <h3 className="text-pms-section-title">Source Evaluation Evidence</h3>
        <ul aria-hidden="true" className={CARD}>
          {[0, 1].map((index) => (
            <li key={index} className="grid gap-1 border-b border-border py-3 last:border-b-0">
              <Skeleton className="h-[1lh] w-48 text-pms-body" />
              <Skeleton className="h-[1lh] w-64 max-w-full text-pms-label" />
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-4">
        <h3 className="text-pms-section-title">Weekly Plan</h3>
        <article aria-hidden="true" className={CARD}>
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="grid gap-1">
              <Skeleton className="h-[1lh] w-56 text-pms-body" />
              <Skeleton className="h-[1lh] w-40 text-pms-label" />
            </div>
            <Skeleton className="h-6 w-24 rounded-pms-tag" />
          </header>
          <DefinitionGrid items={WEEK_FACTS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
        </article>
      </section>
    </SkeletonRegion>
  );
}
