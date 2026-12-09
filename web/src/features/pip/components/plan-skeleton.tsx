import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { Skeleton } from "@/components/ui/skeleton";

const CARD = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
const FACTS = ["Employee", "Origin", "Enrolled On", "Acknowledged On", "Reason for Enrollment"] as const;
const WEEK_FACTS = ["Goal", "Target", "Actions and Deliverables", "Support"] as const;

/** The loading state of one plan: its title and status, its facts, the failed indicators, the weeks, and the history. */
export function PlanSkeleton() {
  return (
    <SkeletonRegion label="Loading the plan" className="grid min-w-0 gap-pms-section">
      <header aria-hidden="true" className="grid gap-2">
        <Skeleton className="h-[1lh] w-80 max-w-full text-pms-section-title" />
        <div>
          <Skeleton className="h-6 w-20 rounded-pms-tag" />
        </div>
      </header>
      <section aria-hidden="true" className={CARD}>
        <DefinitionGrid items={FACTS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-36 max-w-full text-pms-table" /> }))} />
      </section>
      <section className="grid gap-2">
        <h3 className="text-pms-section-title">Failed Indicators</h3>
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
      <section className="grid gap-4">
        <h3 className="text-pms-section-title">History</h3>
        <ol aria-hidden="true" className="grid gap-2">
          {[0, 1].map((index) => (
            <li key={index} className="grid gap-1 border-b border-border pb-2 last:border-b-0">
              <Skeleton className="h-[1lh] w-40 text-pms-table" />
              <Skeleton className="h-[1lh] w-32 text-pms-label" />
            </li>
          ))}
        </ol>
      </section>
    </SkeletonRegion>
  );
}
