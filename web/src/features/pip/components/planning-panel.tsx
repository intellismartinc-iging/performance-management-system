"use client";

import type { ExcludeIndicatorRequestDto } from "@pms/shared-types";
import { useState, useTransition } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DataTable } from "@/components/organisms/data-table";
import { TableCard } from "@/components/molecules/table-card";
import { ReasonDialog } from "@/components/molecules/reason-dialog";
import { Button } from "@/components/ui/button";
import { ResultAlert } from "@/features/pip/components/result-alert";
import type { PipActionResult } from "@/features/pip/services/pip-actions";
import { indicatorName } from "@/features/pip/services/plan-title";
import type { PlanSourceFacts } from "@/features/pip/services/source-facts";

interface PlanningPanelProps {
  sources: readonly PlanSourceFacts[];
  onExclude: (sourceId: string, body: ExcludeIndicatorRequestDto) => Promise<PipActionResult>;
  onRestore: (sourceId: string) => Promise<PipActionResult>;
  onReview: (sourceId: string) => Promise<PipActionResult>;
}

/**
 * Staff coverage of each failed indicator. The API checks each source action.
 */
export function PlanningPanel({ sources, onExclude, onRestore, onReview }: PlanningPanelProps) {
  const [result, setResult] = useState<PipActionResult | null>(null);
  const [excluding, setExcluding] = useState<{ sourceId: string; name: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<PipActionResult>) {
    setResult(null);
    startTransition(async () => {
      const outcome = await action();
      setResult(outcome.message ? outcome : null);
    });
  }

  function sourceActions(source: PlanSourceFacts, name: string) {
    return (
      <div className="flex flex-wrap gap-2">
        {!source.coveredByWeekId && !source.exclusionReason && (
          <Button variant="outline" className="min-h-pms-touch" disabled={isPending} aria-label={`Exclude ${name}`} onClick={() => setExcluding({ sourceId: source.sourceId, name })}>
            Exclude
          </Button>
        )}
        {source.exclusionReason && (
          <Button variant="outline" className="min-h-pms-touch" disabled={isPending} aria-label={`Restore ${name}`} onClick={() => run(() => onRestore(source.sourceId))}>
            Restore
          </Button>
        )}
        {!source.isReferralReviewed && (source.coveredByWeekId || source.exclusionReason) && (
          <Button variant="outline" className="min-h-pms-touch" disabled={isPending} aria-label={`Mark ${name} Reviewed`} onClick={() => run(() => onReview(source.sourceId))}>
            Mark Reviewed
          </Button>
        )}
      </div>
    );
  }

  return (
    <section className="grid gap-4 rounded-pms-card border border-border bg-card p-4" aria-labelledby="plan-planning">
      <h3 id="plan-planning" className="text-pms-section-title">
        Failed KPI Coverage
      </h3>
      <ResultAlert result={result} />
      <p className="text-pms-label text-muted-foreground">
        Map each failed indicator to a weekly section or record a reason for excluding it.
      </p>
      <TableCard>
        <DataTable
          caption="Failed KPI Coverage"
          rows={sources.map((source, index) => ({ source, name: source.indicatorName ?? indicatorName(index) }))}
          getRowId={({ source }) => source.sourceId}
          emptyMessage="No failed indicators."
          columns={[
            { id: "indicator", heading: "Failed Indicator", renderCell: ({ name }) => name },
            { id: "evaluation", heading: "Evaluation", renderCell: ({ source }) => source.evaluationName ?? "Not recorded" },
            { id: "coverage", heading: "Coverage", renderCell: ({ source }) => (
              <StatusBadge
                label={source.exclusionReason ? "Excluded" : source.coveredByWeekId ? "Covered" : "Unaddressed"}
                tone={source.exclusionReason ? "neutral" : source.coveredByWeekId ? "complete" : "active"}
              />
            ) },
            { id: "action", heading: "Action", renderCell: ({ source, name }) => sourceActions(source, name) },
          ]}
        />
      </TableCard>
      <ReasonDialog
        open={excluding !== null}
        title={`Exclude ${excluding?.name ?? "Indicator"}?`}
        description="The employee sees the exclusion and its reason. Restore the indicator to plan a week for it."
        reasonLabel="Reason for Exclusion"
        confirmLabel="Exclude"
        onClose={() => setExcluding(null)}
        onConfirm={(reason) => {
          const target = excluding;
          setExcluding(null);
          if (target) run(() => onExclude(target.sourceId, { exclusionReason: reason }));
        }}
      />
    </section>
  );
}
