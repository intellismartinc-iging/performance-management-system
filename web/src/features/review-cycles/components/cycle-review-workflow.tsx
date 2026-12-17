import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { CycleVisibilityFields } from "@/features/review-cycles/components/cycle-moved-fields";
import { EvaluationContent } from "@/features/review-cycles/components/evaluation-content";
import { StageCard } from "@/features/review-cycles/components/stage-card";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import type { CycleDraft, StageDraft } from "@/features/review-cycles/services/cycle-draft";
import { barredPeerIds, configuredReviewees, quotaOf } from "@/features/review-cycles/services/peer-candidates";
import { STAGE_WORDS } from "@/features/review-cycles/services/stage-content";
import { formatWorkspaceDate } from "@/utils/workspace-date";

interface ReviewWorkflowCardProps {
  draft: CycleDraft;
  options: ReviewCycleOptionsDto;
  reviewees: ReviewCycleOptionsDto["employees"];
}

const day = (value: string) => formatWorkspaceDate(value || null);

/** How many reviewees have enough peers, in one line. */
function peerWords({ draft, options, reviewees }: ReviewWorkflowCardProps): string {
  const quota = quotaOf(draft.anonymityMinimum);
  if (quota === null) return "Set the anonymity minimum to count the configured reviewees.";
  const configured = configuredReviewees({
    reviewees,
    employees: options.employees,
    choices: draft.peerChoices,
    barredIds: barredPeerIds(options.hrEvaluators, draft.stages),
    quota,
  });
  return `${configured.length} of ${reviewees.length} ${reviewees.length === 1 ? "reviewee" : "reviewees"} configured`;
}

function GoalDates({ draft }: { draft: CycleDraft }) {
  return (
    <div className="grid min-w-0 gap-3 rounded-pms-control border border-border bg-muted p-4">
      <div className="grid min-w-0 gap-1">
        <h5 className="text-pms-table font-semibold">Goal Accomplishment & Verification</h5>
        <p className="text-pms-label font-normal text-muted-foreground">
          Employees submit goal accomplishments, and managers verify them before the Manager Assessment.
        </p>
      </div>
      <DefinitionGrid
        items={[
          { label: "Employee Accomplishment Deadline", value: day(draft.accomplishmentDeadline) },
          { label: "Manager Verification Deadline", value: day(draft.verificationDeadline) },
        ]}
      />
    </div>
  );
}

/** Card 4 of the review step: the stages that run and who reads the results. */
export function ReviewWorkflowCard(props: ReviewWorkflowCardProps) {
  const { draft, options } = props;
  const hasPeerStage = draft.stages.some((stage) => stage.perspective === "peer");
  const minimum = (
    <DefinitionGrid columns={1} items={[{ label: "Anonymity Minimum", value: draft.anonymityMinimum.trim() || "Not set" }]} />
  );

  function detailsOf({ perspective, deadline, evaluatorId }: StageDraft) {
    const evaluator = options.hrEvaluators.find((person) => person.employeeId === evaluatorId)?.name;
    return (
      <div className="grid min-w-0 content-start gap-4 md:grid-cols-2">
        <DefinitionGrid
          columns={1}
          items={[
            { label: `${STAGE_WORDS[perspective].title} Deadline`, value: day(deadline) },
            ...(perspective === "hr" ? [{ label: "HR evaluator", value: evaluator ?? "Not set" }] : []),
          ]}
        />
        <EvaluationContent kind={perspective} draft={draft} />
      </div>
    );
  }

  return (
    <WizardSection
      number={4}
      title="Assessment Workflow & Visibility Rules"
      note="Sequential milestone calendar and cross-role privacy matrix"
    >
      <hr className="border-border" />
      <div className="grid min-w-0 gap-1">
        <h3 className="text-pms-card-title font-semibold">Assessment Stages</h3>
        <p className="text-pms-body text-muted-foreground">Set the sequence of assessments and their deadlines.</p>
      </div>
      {draft.stages.map((stage, index) => (
        <StageCard
          key={stage.perspective}
          title={STAGE_WORDS[stage.perspective].title}
          note={STAGE_WORDS[stage.perspective].note}
          number={index + 1}
          isReadOnly
        >
          {stage.perspective === "self" && <GoalDates draft={draft} />}
          {stage.perspective === "peer" && (
            <div className="grid min-w-0 gap-2">
              <p className="text-pms-label tabular-nums">{peerWords(props)}</p>
              {minimum}
            </div>
          )}
          {detailsOf(stage)}
          {stage.perspective === "upward" && !hasPeerStage && minimum}
        </StageCard>
      ))}
      <CycleVisibilityFields values={draft} isReadOnly />
    </WizardSection>
  );
}
