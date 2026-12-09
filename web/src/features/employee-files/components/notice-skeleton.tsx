import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { FieldSkeleton } from "@/components/molecules/field-skeleton";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { Skeleton } from "@/components/ui/skeleton";

const LABELS = ["Category", "Explanation Deadline", "Incident Date", "Incident Reference", "Issued On", "Closed On"] as const;

/**
 * The loading state of a notice as its employee reads it: the subject and the status, the card of the
 * notice, and the box of their one explanation. A test keeps the labels equal to the real ones.
 */
export function NoticeSkeleton() {
  return (
    <SkeletonRegion label="Loading the notice" className="grid min-w-0 gap-pms-section">
      <header aria-hidden="true" className="grid gap-2">
        <Skeleton className="h-[1lh] w-80 max-w-full text-pms-section-title" />
        <div>
          <Skeleton className="h-6 w-20 rounded-pms-tag" />
        </div>
      </header>
      <section aria-hidden="true" className="grid gap-4 rounded-pms-card border border-border bg-card p-4">
        <DefinitionGrid items={LABELS.map((label) => ({ label, value: <Skeleton className="h-[1lh] w-32 max-w-full text-pms-table" /> }))} />
        <div className="grid max-w-pms-copy gap-2">
          <Skeleton className="h-[1lh] w-full text-pms-body" />
          <Skeleton className="h-[1lh] w-2/3 text-pms-body" />
        </div>
      </section>
      <section className="grid max-w-pms-copy gap-4">
        <FieldSkeleton
          field={{ label: "Your explanation", kind: "textarea", required: true, note: "You can send one explanation. It cannot be changed after you send it." }}
        />
        <div>
          <Skeleton aria-hidden="true" data-slot="skeleton-action" className="h-pms-touch w-44 rounded-pms-control" />
        </div>
      </section>
    </SkeletonRegion>
  );
}
