import type { ResultDetailDto } from "@pms/shared-types";
import { BriefcaseBusinessIcon, CalendarIcon, EyeIcon, RefreshCwIcon } from "lucide-react";

import { FactsCard } from "@/components/molecules/facts-card";
import { MetricCard } from "@/components/molecules/metric-card";
import { CARD_HOVER_CLASS } from "@/constants/card-motion";
import { formatScore, formatWeight, performanceComponents } from "@/features/review-cycles/services/result-words";
import { formatWorkspaceDate } from "@/utils/workspace-date";

/** Who is rated, in which cycle, and whether the result is released: the card at the top, as in Review Details. */
export function ResultSummary({ result }: { result: ResultDetailDto }) {
  return (
    <section aria-label="Result summary">
      <FactsCard
        employee={{ name: result.employeeName, position: result.position }}
        isOneRow
        facts={[
          { label: "Department", value: result.department ?? "Not set", icon: BriefcaseBusinessIcon },
          { label: "Review Cycle", value: result.cycleName, icon: RefreshCwIcon },
          {
            label: "Evaluation Period",
            value: <span className="whitespace-nowrap">{`${formatWorkspaceDate(result.evaluationStart)} to ${formatWorkspaceDate(result.evaluationEnd)}`}</span>,
            icon: CalendarIcon,
          },
          {
            label: "Results Visibility",
            value: result.releasedAt ? `Released on ${formatWorkspaceDate(result.releasedAt)}` : "Not released",
            icon: EyeIcon,
          },
        ]}
      />
    </section>
  );
}

/** The overall rating and each component with its weight. A component that does not apply has no card. */
export function PerformanceOverview({ result }: { result: ResultDetailDto }) {
  return (
    <section aria-label="Performance Overview" className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
      {/* A line under every number: the cards of a row take the height of the tallest, and one without would show a blank space. */}
      <MetricCard
        label="Overall Performance Rating"
        value={formatScore(result.overallScore)}
        description="Weighted from the scores below"
        className={CARD_HOVER_CLASS}
      />
      {performanceComponents(result).map((component) => (
        <MetricCard
          key={component.id}
          label={component.name}
          value={formatScore(component.score)}
          description={`Weight ${formatWeight(component.weight)}`}
          className={CARD_HOVER_CLASS}
        />
      ))}
    </section>
  );
}
