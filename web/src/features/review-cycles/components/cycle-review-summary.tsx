import type { ReviewCycleOptionsDto, ReviewCycleReadinessDto } from "@pms/shared-types";
import { Button } from "@/components/ui/button";
import { ReviewDetailsCard, ReviewRevieweesCard } from "@/features/review-cycles/components/cycle-review-cards";
import { ReviewSetupCard } from "@/features/review-cycles/components/cycle-review-setup";
import { ReviewWorkflowCard } from "@/features/review-cycles/components/cycle-review-workflow";
import type { CycleDraft } from "@/features/review-cycles/services/cycle-draft";
import { WIZARD_STEP_NAMES } from "@/features/review-cycles/services/wizard-steps";

/** The wizard step that owns a readiness problem. */
const OWNER = {
  details: 1,
  participants: 2,
  kpi: 3,
  behavioral: 3,
  stages: 4,
} as const satisfies Record<ReviewCycleReadinessDto[number]["step"], number>;

/** Fields that the API reports under the details step, and that stand on a later one. */
const MOVED_FIELD_STEPS: Readonly<Record<string, number>> = {
  verificationDeadline: 4,
  accomplishmentDeadline: 4,
  behavioralWeight: 3,
};

interface CycleReviewSummaryProps {
  draft: CycleDraft;
  options: ReviewCycleOptionsDto;
  /** What blocks the launch of a saved draft. Left out for a new cycle, which has no readiness yet. */
  issues?: ReviewCycleReadinessDto;
  onFix?: (step: number) => void;
}

/** What blocks the launch, each problem with a button to the step that owns it. */
function Readiness({ issues, onFix }: { issues: ReviewCycleReadinessDto; onFix?: (step: number) => void }) {
  if (issues.length === 0) {
    return <p className="text-pms-body">Nothing blocks the launch.</p>;
  }
  return (
    <>
    <p className="text-pms-label text-muted-foreground">As saved. Save the draft to check again.</p>
    <ul aria-label="Before launch" className="grid gap-2">
      {issues.map((issue) => {
        const step = MOVED_FIELD_STEPS[issue.field] ?? OWNER[issue.step];
        return (
          <li key={`${issue.field}-${issue.message}`} className="flex flex-wrap items-center justify-between gap-2 rounded-pms-control border border-border p-3">
            <span className="min-w-0 text-pms-body">{issue.message}</span>
            <Button type="button" variant="outline" className="min-h-pms-touch rounded-pms-control" onClick={() => onFix?.(step)}>
              Fix in {WIZARD_STEP_NAMES[step - 1]}
            </Button>
          </li>
        );
      })}
    </ul>
    </>
  );
}

/** The last step: what the draft holds, so HR checks it before saving. Nothing here can be changed. */
export function CycleReviewSummary({ draft, options, issues, onFix }: CycleReviewSummaryProps) {
  const chosen = new Set(draft.participantIds);
  const reviewees = options.employees.filter((person) => chosen.has(person.employeeId));

  return (
    <section aria-label="What the cycle holds" className="grid min-w-0 gap-4">
      {issues && <Readiness issues={issues} onFix={onFix} />}
      <ReviewDetailsCard draft={draft} />
      <ReviewRevieweesCard reviewees={reviewees} />
      <ReviewSetupCard draft={draft} options={options} reviewees={reviewees} />
      <ReviewWorkflowCard draft={draft} options={options} reviewees={reviewees} />
      <p className="max-w-pms-copy text-pms-body text-muted-foreground">
        Save as Draft keeps the cycle to launch later. Launch Cycle starts it now.
      </p>
    </section>
  );
}
