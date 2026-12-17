import type { EvaluatorType, ResultBehaviorDto, ResultDetailDto, ResultGoalsDto } from "@pms/shared-types";
import { ClipboardListIcon, MessageSquareTextIcon, ScaleIcon, TargetIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SectionCard } from "@/components/molecules/section-card";
import { DataTable } from "@/components/organisms/data-table";
import { EVALUATOR_TYPE_LABELS } from "@/constants/domain-labels";
import { ResultFeedback } from "@/features/review-cycles/components/result-feedback";
import { PerformanceOverview, ResultSummary } from "@/features/review-cycles/components/result-summary";
import { formatScore, formatWeight, performanceComponents } from "@/features/review-cycles/services/result-words";
import { formatWorkspaceDate } from "@/utils/workspace-date";

const Muted = ({ children }: { children: ReactNode }) => <p className="text-pms-body text-(color:--pms-subtitle)">{children}</p>;

const achievement = (isTargetMet: boolean | null) =>
  isTargetMet === null ? "Not scored" : isTargetMet ? "Achieved" : "Below Target";

function Goals({ goals }: { goals: ResultGoalsDto | null }) {
  if (!goals) return <Muted>Goals Performance does not apply to this cycle.</Muted>;
  return (
    <>
      <Muted>{[goals.templateName, goals.templateVersion && `v${goals.templateVersion}`].filter(Boolean).join(" · ")}</Muted>
      <DataTable
        caption="Goals Performance indicators"
        rows={goals.indicators}
        getRowId={(row) => row.indicatorId}
        emptyMessage="No indicator was frozen for this employee."
        columns={[
          { id: "name", heading: "Performance Indicator", renderCell: (row) => <span className="whitespace-normal">{row.name}</span> },
          { id: "unit", heading: "Measurement Unit", renderCell: (row) => row.unit ?? "Not set" },
          { id: "target", heading: "Target", renderCell: (row) => row.target ?? "Not set" },
          { id: "actual", heading: "Verified Actual Result", renderCell: (row) => row.actualValue ?? "Not reported" },
          { id: "achievement", heading: "Achievement Status", renderCell: (row) => achievement(row.isTargetMet) },
          { id: "score", heading: "Score", renderCell: (row) => formatScore(row.score) },
        ]}
      />
    </>
  );
}

/** The cell of one question and one perspective: a rating, or why there is none. */
function ratingWords(behavior: ResultBehaviorDto, perspective: EvaluatorType, ratings: ResultBehaviorDto["questions"][number]["ratings"]) {
  if (behavior.assessments.some((row) => row.perspective === perspective && row.isWithheld)) return "Withheld";
  const found = ratings.find((entry) => entry.perspective === perspective);
  if (found) return found.rating.toFixed(2);
  // An anonymous question with too few ratings shows none (Res-008).
  return perspective === "peer" || perspective === "upward" ? "Withheld" : "Not Observed";
}

function Behavior({ behavior }: { behavior: ResultBehaviorDto }) {
  const perspectives = [...new Set(behavior.assessments.map((row) => row.perspective))];
  return (
    <>
      <SectionCard title="Behavioral Performance Ratings" icon={TargetIcon}>
        <Muted>
          Average of the observed ratings from 1 to 5. Unanswered and Not Observed answers are left out, and written answers
          are not scored. A group below the anonymity minimum is withheld.
        </Muted>
        <DataTable
          caption="Behavioral ratings"
          rows={behavior.questions}
          getRowId={(row) => row.questionId}
          emptyMessage="This template has no rating question."
          columns={[
            { id: "prompt", heading: "Behavioral Indicator", renderCell: (row) => <span className="whitespace-normal">{row.prompt}</span> },
            ...perspectives.map((perspective) => ({
              id: perspective,
              heading: EVALUATOR_TYPE_LABELS[perspective],
              renderCell: (row: ResultBehaviorDto["questions"][number]) => ratingWords(behavior, perspective, row.ratings),
            })),
          ]}
        />
      </SectionCard>
      <SectionCard title="Assessments" icon={ClipboardListIcon}>
        <DataTable
          caption="Assessment summary"
          rows={behavior.assessments}
          getRowId={(row) => `${row.perspective}-${row.evaluatorName ?? "group"}`}
          emptyMessage="No assessment was submitted."
          columns={[
            { id: "assessment", heading: "Assessment", renderCell: (row) => EVALUATOR_TYPE_LABELS[row.perspective] },
            { id: "evaluator", heading: "Evaluator", renderCell: (row) => row.evaluatorName ?? "Anonymous group" },
            {
              id: "submitted",
              heading: "Submitted",
              renderCell: (row) => (row.submittedAt ? formatWorkspaceDate(row.submittedAt) : `${row.submittedCount} submitted`),
            },
            { id: "rating", heading: "Behavioral Rating", renderCell: (row) => (row.isWithheld ? "Withheld" : formatScore(row.rating)) },
          ]}
        />
      </SectionCard>
      <SectionCard title="Written Feedback" icon={MessageSquareTextIcon}>
        <ResultFeedback behavior={behavior} />
      </SectionCard>
    </>
  );
}

/** One finalized result with the evidence that finalization froze (PRD 9.9). */
export function ResultDetails({ result }: { result: ResultDetailDto }) {
  const components = performanceComponents(result);

  if (result.isPartial) {
    return (
      <div className="grid min-w-0 gap-4">
        <ResultSummary result={result} />
        <Muted>You can view the assessments released to you. Whole-result scores are unavailable with partial access.</Muted>
        {result.behavioral && <Behavior behavior={result.behavioral} />}
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-4">
      <ResultSummary result={result} />
      <PerformanceOverview result={result} />
      <SectionCard title="Goals Performance" icon={TargetIcon}>
        <Goals goals={result.goals} />
      </SectionCard>
      {result.behavioral ? (
        <Behavior behavior={result.behavioral} />
      ) : (
        <SectionCard title="Behavioral Performance Ratings" icon={TargetIcon}>
          <Muted>Behavioral Performance does not apply to this cycle.</Muted>
        </SectionCard>
      )}
      <SectionCard title="Overall Performance Summary" icon={ScaleIcon}>
        <DataTable
          caption="Overall performance summary"
          rows={components}
          getRowId={(row) => row.id}
          emptyMessage="No component applies."
          columns={[
            { id: "name", heading: "Performance Dimension", renderCell: (row) => row.name },
            { id: "score", heading: "Score", renderCell: (row) => formatScore(row.score) },
            { id: "weight", heading: "Configured Weight", renderCell: (row) => formatWeight(row.weight) },
            {
              id: "contribution",
              heading: "Weighted Contribution",
              renderCell: (row) => formatScore(row.score === null ? null : row.score * row.weight),
            },
          ]}
        />
        <Muted>The calculation uses unrounded scores. The page rounds to two decimals.</Muted>
      </SectionCard>
    </div>
  );
}
