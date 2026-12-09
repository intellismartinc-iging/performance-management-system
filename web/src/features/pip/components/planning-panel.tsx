"use client";

import type { ExcludeIndicatorRequestDto, ImprovementPlanSourceDto, PipStatus } from "@pms/shared-types";
import { useState, useTransition } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DataTable } from "@/components/organisms/data-table";
import { TableCard } from "@/components/molecules/table-card";
import { ConfirmationDialog } from "@/components/molecules/confirmation-dialog";
import { ReasonDialog } from "@/components/molecules/reason-dialog";
import { Button } from "@/components/ui/button";
import { ResultAlert } from "@/features/pip/components/result-alert";
import type { PipActionResult } from "@/features/pip/services/pip-actions";
import { indicatorName } from "@/features/pip/services/plan-title";

type Source = Pick<
  ImprovementPlanSourceDto,
  "sourceId" | "frozenActual" | "frozenTarget" | "unit" | "coveredByWeekId" | "exclusionReason" | "isReferralReviewed" | "indicatorName" | "evaluationName"
>;

interface PlanningPanelProps {
  state: PipStatus;
  inDialog?: boolean;
  inPlanning?: boolean;
  sources: readonly Source[];
  onActivate: () => Promise<PipActionResult>;
  onExclude: (sourceId: string, body: ExcludeIndicatorRequestDto) => Promise<PipActionResult>;
  onRestore: (sourceId: string) => Promise<PipActionResult>;
  onReview: (sourceId: string) => Promise<PipActionResult>;
}

const PLANNING: readonly PipStatus[] = ["awaiting_planning", "draft"];

/**
 * Staff planning of a plan (Pip-006 to Pip-008): coverage of each failed indicator, and the start
 * of the plan. The API checks every rule again and names each blocker.
 */
export function PlanningPanel({ state, inDialog = false, inPlanning = false, sources, onActivate, onExclude, onRestore, onReview }: PlanningPanelProps) {
  const [result, setResult] = useState<PipActionResult | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [excluding, setExcluding] = useState<{ sourceId: string; name: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<PipActionResult>) {
    setResult(null);
    startTransition(async () => {
      const outcome = await action();
      setResult(outcome.message ? outcome : null);
    });
  }

  function sourceActions(source: Source, name: string) {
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

  const showCoverage = inDialog || inPlanning;
  return (
    <section className="grid gap-4 rounded-pms-card border border-border bg-card p-4" aria-labelledby="plan-planning">
      <h3 id="plan-planning" className="text-pms-section-title">
        {showCoverage ? "Failed KPI Coverage" : "Planning"}
      </h3>
      <ResultAlert result={result} />
      {showCoverage ? (
        <>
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
                ...(inPlanning ? [{ id: "evaluation", heading: "Evaluation", renderCell: ({ source }: { source: Source }) => source.evaluationName ?? "Not recorded" }] : []),
                { id: "coverage", heading: "Coverage", renderCell: ({ source }) => (
                  <StatusBadge
                    label={source.exclusionReason ? "Excluded" : source.coveredByWeekId ? "Covered" : "Unaddressed"}
                    tone={source.coveredByWeekId ? "complete" : "neutral"}
                  />
                ) },
                { id: "action", heading: "Action", renderCell: ({ source, name }) => sourceActions(source, name) },
              ]}
            />
          </TableCard>
        </>
      ) : sources.length > 0 && (
        <ul className="grid gap-2">
          {sources.map((source, index) => {
            const name = indicatorName(index);
            return (
              <li key={source.sourceId} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-b-0">
                <p className="text-pms-table">
                  {name}: actual {source.frozenActual ?? "not recorded"}, target {source.frozenTarget ?? "not recorded"} {source.unit ?? ""}
                </p>
                {sourceActions(source, name)}
              </li>
            );
          })}
        </ul>
      )}
      {!showCoverage && PLANNING.includes(state) && (
        <div>
          <Button className="min-h-pms-touch" disabled={isPending} onClick={() => setIsStarting(true)}>
            Start Plan
          </Button>
        </div>
      )}
      <ConfirmationDialog
        open={isStarting}
        title="Start Plan?"
        description="The employee sees the plan and its weeks from now on, and the weeks can no longer be edited."
        confirmLabel="Start Plan"
        onClose={() => setIsStarting(false)}
        onConfirm={() => {
          setIsStarting(false);
          run(onActivate);
        }}
      />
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
