"use client";

import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { RequiredMark } from "@/components/atoms/required-mark";
import { FormSelect } from "@/components/molecules/form-select";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CycleDeadlineFields } from "@/features/review-cycles/components/cycle-moved-fields";
import { EvaluationContent } from "@/features/review-cycles/components/evaluation-content";
import type { PeerSetup } from "@/features/review-cycles/components/peer-assignment-dialog";
import { AnonymityMinimumField, PeerReviewerAssignment } from "@/features/review-cycles/components/peer-reviewer-assignment";
import { StageCard } from "@/features/review-cycles/components/stage-card";
import type { CycleDraft, StageDraft, StageKind } from "@/features/review-cycles/services/cycle-draft";
import { barredPeerIds } from "@/features/review-cycles/services/peer-candidates";
import { STAGE_WORDS } from "@/features/review-cycles/services/stage-content";
import { STAGE_ORDER, toggled } from "@/features/review-cycles/services/stage-order";

interface CycleStagesStepProps {
  draft: CycleDraft;
  /** The people who can evaluate: the peers, and the HR evaluators that the API offers. */
  options: Pick<ReviewCycleOptionsDto, "employees" | "hrEvaluators">;
  onEdit: (change: Partial<CycleDraft>) => void;
  /** The message of a field, by its path, for example "stages.1.deadline". */
  errors?: Readonly<Record<string, string>>;
}

const OPTIONAL_LABELS: Partial<Record<StageKind, string>> = {
  peer: "Include peer assessment",
  upward: "Include upward assessment",
};

export function CycleStagesStep({ draft, options, onEdit, errors = {} }: CycleStagesStepProps) {
  const { stages } = draft;
  const eligible = options.hrEvaluators.filter((person) => !draft.participantIds.includes(person.employeeId));
  const peers: PeerSetup = {
    employees: options.employees,
    participantIds: draft.participantIds,
    choices: draft.peerChoices,
    barredIds: barredPeerIds(options.hrEvaluators, stages),
    minimum: draft.anonymityMinimum,
    onChange: (peerChoices) => onEdit({ peerChoices }),
    onMinimumChange: (anonymityMinimum) => onEdit({ anonymityMinimum }),
  };
  const hasPeerStage = stages.some((stage) => stage.perspective === "peer");

  function update(index: number, change: Partial<StageDraft>) {
    onEdit({ stages: stages.map((stage, position) => (position === index ? { ...stage, ...change } : stage)) });
  }

  /** The fields of a stage that runs. Its errors and ids follow its place in the draft, as the server counts it. */
  function fieldsOf(stage: StageDraft, index: number) {
    const { title } = STAGE_WORDS[stage.perspective];
    const deadlineId = `stage-${index}-deadline`;
    const deadlineError = errors[`stages.${index}.deadline`];
    return (
      <div className="grid min-w-0 content-start gap-4 md:grid-cols-2">
        <Field data-invalid={Boolean(deadlineError)}>
          {/* gap-0: the required mark sits right after the label, with no space. */}
          <FieldLabel htmlFor={deadlineId} className="gap-0 text-pms-label">
            <span>
              <span className="sr-only">{title} </span>
              Deadline
            </span>
            <RequiredMark />
          </FieldLabel>
          <Input
            id={deadlineId}
            type="date"
            className="min-h-pms-touch rounded-pms-control"
            value={stage.deadline}
            aria-required
            aria-invalid={Boolean(deadlineError)}
            aria-describedby={deadlineError ? `${deadlineId}-error` : undefined}
            onChange={(event) => update(index, { deadline: event.target.value })}
          />
          <FieldError id={`${deadlineId}-error`}>{deadlineError}</FieldError>
        </Field>
        {stage.perspective === "hr" &&
          (eligible.length === 0 ? (
            <Field>
              <FieldDescription>No HR administrator of this company is available to evaluate.</FieldDescription>
            </Field>
          ) : (
            <FormSelect
              label="HR evaluator"
              value={stage.evaluatorId || null}
              options={eligible.map((person) => ({ value: person.employeeId, label: person.name }))}
              onChange={(evaluatorId) => update(index, { evaluatorId })}
              error={errors[`stages.${index}.evaluatorId`]}
            />
          ))}
        <EvaluationContent kind={stage.perspective} draft={draft} />
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-pms-section">
      <div className="min-w-0 rounded-pms-card border border-border bg-card p-4 md:p-5">
        <h3 className="text-pms-card-title font-semibold">Assessment Stages</h3>
        <p className="text-pms-body text-muted-foreground">
          Set the sequence of assessments and their deadlines. Each deadline must be after the one before it. Dates are in
          Asia/Manila time.
        </p>
      </div>
      {STAGE_ORDER.map((kind) => {
        const index = stages.findIndex((stage) => stage.perspective === kind);
        const stage = stages[index];
        const label = OPTIONAL_LABELS[kind];
        if (!stage && !label) return null;
        return (
          <StageCard
            key={kind}
            title={STAGE_WORDS[kind].title}
            note={STAGE_WORDS[kind].note}
            number={stage ? index + 1 : undefined}
            optional={label ? { label, isIncluded: Boolean(stage), onChange: (isIncluded) => onEdit({ stages: toggled(stages, kind, isIncluded) }) } : undefined}
          >
            {stage && (
              <>
                {kind === "self" && <CycleDeadlineFields values={draft} onChange={onEdit} errors={errors} />}
                {kind === "peer" && <PeerReviewerAssignment peers={peers} minimumError={errors.anonymityThreshold} />}
                {fieldsOf(stage, index)}
                {kind === "upward" && !hasPeerStage && <AnonymityMinimumField peers={peers} error={errors.anonymityThreshold} />}
              </>
            )}
          </StageCard>
        );
      })}
    </div>
  );
}
