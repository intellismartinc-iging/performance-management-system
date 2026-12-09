"use client";

import type { CycleAttentionItem } from "@/features/review-cycles/services/attention-reader";
import Link from "next/link";

import { StatusBadge } from "@/components/atoms/status-badge";
import { useListMemory } from "@/components/organisms/list-memory";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { formatWorkspaceDate } from "@/utils/workspace-date";

const PAGE_SIZE = 3;
const PAGE_BUTTON_CLASS = "min-h-pms-touch min-w-pms-touch rounded-pms-control aria-disabled:opacity-50";
const INITIAL_PAGE = { page: 1 };

function countLabel(count: number, label: string) {
  return `${count} ${label}${count === 1 ? "" : "s"}`;
}

function Item({ item, onNavigate }: { item: CycleAttentionItem; onNavigate: () => void }) {
  const isActive = item.state === "active";
  return (
    <li className="grid min-w-0 gap-1 py-1.5">
      <div className="min-w-0">
        <Link
          onNavigate={onNavigate}
          href={`/review-cycles/${item.cycleId}${isActive ? "?tab=progress" : ""}`}
          className="grid min-h-pms-touch min-w-pms-touch w-fit max-w-full content-center rounded-pms-control text-pms-label font-semibold wrap-anywhere underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {item.name}
        </Link>
        {!isActive && (
          <p className="flex flex-wrap gap-x-2 text-pms-label text-muted-foreground">
            <span>
              {item.activationDate
                ? `Scheduled for ${formatWorkspaceDate(item.activationDate)}`
                : "Activation date not set"}
            </span>
            <span>{countLabel(item.blockerCount, "blocker")}</span>
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 pb-1">
        {isActive ? (
          <>
            {item.overdueReviews > 0 && (
              <StatusBadge label={countLabel(item.overdueReviews, "overdue review")} tone="alert" />
            )}
            {item.overdueReports > 0 && (
              <StatusBadge label={countLabel(item.overdueReports, "overdue KPI report")} tone="alert" />
            )}
          </>
        ) : (
          <StatusBadge label="Activation blocked" tone="alert" />
        )}
      </div>
    </li>
  );
}

interface CycleAttentionProps {
  items: readonly CycleAttentionItem[];
  onNavigate: () => void;
}

/** The cycles that wait for HR (PRD 10.2 and 10.9). */
export function CycleAttention({ items, onNavigate }: CycleAttentionProps) {
  const [remembered, change] = useListMemory("review-cycles:attention", INITIAL_PAGE);
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(remembered.page, pageCount);
  const first = (page - 1) * PAGE_SIZE;
  const last = Math.min(first + PAGE_SIZE, total);

  return (
    <section aria-label="Needs attention" className="flex min-h-0 min-w-0 flex-col text-pms-body">
      <header className="flex flex-wrap shrink-0 items-baseline justify-between gap-x-4 gap-y-1 border-b border-border pb-2">
        <h3 className="text-pms-body font-semibold">Needs attention</h3>
        <p className="text-pms-label tabular-nums text-muted-foreground">{countLabel(total, "cycle")}</p>
      </header>
      {total === 0 ? (
        <p className="py-3 text-pms-label text-muted-foreground">No cycles need attention.</p>
      ) : (
        <ul role="list" className="min-h-0 divide-y divide-border overflow-y-auto px-1">
          {items.slice(first, last).map((item) => (
            <Item key={item.cycleId} item={item} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
      {pageCount > 1 && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
          <p role="status" className="text-pms-label tabular-nums text-muted-foreground">
            {first + 1 === last ? last : `${first + 1}–${last}`} of {total}
          </p>
          <Pagination aria-label="Attention queue pagination" className="mx-0 w-auto">
            <PaginationContent className="gap-2">
              <PaginationItem>
                <Button
                  type="button"
                  variant="outline"
                  className={PAGE_BUTTON_CLASS}
                  disabled={page === 1}
                  focusableWhenDisabled
                  onClick={() => change({ page: page - 1 })}
                >
                  Previous
                </Button>
              </PaginationItem>
              <PaginationItem>
                <Button
                  type="button"
                  variant="outline"
                  className={PAGE_BUTTON_CLASS}
                  disabled={page === pageCount}
                  focusableWhenDisabled
                  onClick={() => change({ page: page + 1 })}
                >
                  Next
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </section>
  );
}
