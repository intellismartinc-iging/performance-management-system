"use client";

import { useRouter } from "next/navigation";
import type { ReviewCycleOptionsDto, ReviewCycleReadinessDto } from "@pms/shared-types";

import { BackLink } from "@/components/molecules/back-link";
import { PageHeader } from "@/components/molecules/page-header";
import { PinnedBody } from "@/components/molecules/pinned-body";
import { StepCard } from "@/components/molecules/step-card";
import { UnsavedChangesDialog } from "@/components/molecules/unsaved-changes-dialog";
import { PINNED_STACK_CLASS } from "@/constants/pinned-layout";
import { LaunchNewCycle } from "@/features/review-cycles/components/cycle-launch-new";
import { CycleManage } from "@/features/review-cycles/components/cycle-manage";
import { CycleSetupStepper } from "@/features/review-cycles/components/cycle-setup-stepper";
import { SaveDraftButton, WizardActions } from "@/features/review-cycles/components/cycle-wizard-actions";
import { WizardNotices } from "@/features/review-cycles/components/cycle-wizard-notices";
import { StepBody } from "@/features/review-cycles/components/cycle-wizard-step-body";
import { useCycleWizard } from "@/features/review-cycles/hooks/use-cycle-wizard";
import { useWizardFocus } from "@/features/review-cycles/hooks/use-wizard-focus";
import { REVIEW_STEP, type CycleDraft } from "@/features/review-cycles/services/cycle-draft";
import { LAUNCH_FAILED } from "@/features/review-cycles/services/launch-confirmation";
import { WIZARD_STEPS } from "@/features/review-cycles/services/wizard-steps";

interface CycleWizardProps {
  options: ReviewCycleOptionsDto;
  /** Set to edit a saved draft: the draft to start from, and what blocks its launch. */
  edit?: {
    draft: CycleDraft;
    issues: ReviewCycleReadinessDto;
    removedParticipants?: number;
    /** True after a new cycle was saved and its launch was refused: the wizard opens on the review step. */
    launchRefused?: boolean;
    /** Launches the saved draft. It redirects on success, and returns a message when it cannot. */
    onLaunch?: () => Promise<{ message: string }>;
    /** Schedules the saved draft for the day its assessment starts. */
    onSchedule?: () => Promise<{ message: string }>;
    /** Cancels the cycle with a reason. It redirects on success, and returns a message when it cannot. */
    onCancel?: (input: { reason: string }) => Promise<{ message: string }>;
  };
  /** Saves the draft. It redirects on success, and returns a message when it cannot. */
  onSave: (body: unknown) => Promise<{ message: string }>;
  /** A new cycle only: saves the draft and launches it. It redirects, or returns why the save failed. */
  onLaunchNew?: (body: unknown) => Promise<{ message: string }>;
  /** Where the back link and the leave dialog go: the register. */
  backHref: string;
}

export function CycleWizard({ options, edit, onSave, onLaunchNew, backHref }: CycleWizardProps) {
  const router = useRouter();
  const {
    draft, initialDraft, step, furthest, errors, message, failureTitle, refusals, isPending, isDirty, isLeaving, setIsLeaving,
    invalidSteps, checked, change, goTo, goOn, save, run, isReady, startOver,
  } = useCycleWizard({ options, edit, onSave });
  const { bodyRef, titleRef } = useWizardFocus(step, refusals);

  const removed = edit?.removedParticipants ?? 0;
  const selectedEmployees = options.employees.filter((person) => draft.participantIds.includes(person.employeeId));
  // Problems that have no field of their own: the participants and their template choices.
  const stepNotes = Object.entries(errors)
    .filter(([path]) => path.startsWith("participants"))
    .map(([, text]) => text);
  const current = WIZARD_STEPS[step - 1] ?? WIZARD_STEPS[0];

  const canManage = Boolean(edit?.onLaunch && edit.onCancel);
  const canLaunchNew = !edit && Boolean(onLaunchNew);
  const saveButton = (
    <SaveDraftButton isPending={isPending} isPrimary={step === REVIEW_STEP && !canManage && !canLaunchNew} onSave={save} />
  );

  /** The buttons of the last step: Save as Draft, placed among the ways on that this cycle has. */
  function lastButtons() {
    if (edit?.onLaunch && edit.onCancel) {
      return (
        <CycleManage
          cycleName={initialDraft.name.trim()}
          participantCount={initialDraft.participantIds.length}
          problemCount={edit.issues.length}
          isDirty={isDirty}
          isPending={isPending}
          onLaunch={edit.onLaunch}
          assessmentStart={initialDraft.assessmentStart}
          onSchedule={edit.onSchedule}
          onCancel={edit.onCancel}
          run={run}
        >
          {saveButton}
        </CycleManage>
      );
    }
    if (edit || !onLaunchNew) return saveButton;
    return (
      <LaunchNewCycle
        cycleName={draft.name.trim()}
        participantCount={draft.participantIds.length}
        isPending={isPending}
        onAsk={isReady}
        onConfirm={() => {
          if (checked.success) run(() => onLaunchNew(checked.data), LAUNCH_FAILED);
        }}
      >
        {saveButton}
      </LaunchNewCycle>
    );
  }

  return (
    <div className="fade-reveal grid w-full min-w-0 content-start pinned:flex pinned:h-full pinned:flex-col">
      <div data-slot="record-header" className="min-w-0 pinned:shrink-0">
        <div className="grid min-w-0 gap-1 border-b border-border px-pms-gutter pb-3">
          <BackLink
            href={backHref}
            label="Back to Cycles"
            onClick={(event) => {
              if (!isDirty) return;
              event.preventDefault();
              setIsLeaving(true);
            }}
          />
          <PageHeader
            title={edit ? "Edit Review Cycle" : "Create Review Cycle"}
            description="Configure position-based performance indicators, behavioral assessments, and the assessment sequence."
          />
        </div>
        <div className="min-w-0 px-pms-gutter py-3">
          <CycleSetupStepper currentStep={step} furthestStep={furthest} invalidSteps={invalidSteps} onStepChange={goTo} />
        </div>
      </div>

      <div ref={bodyRef} className={`min-w-0 px-pms-gutter pb-pms-section pinned:pb-0 ${PINNED_STACK_CLASS}`}>
        <PinnedBody label="Review cycle step" resetKey={String(step)} className="grid content-start gap-4 tall:flex tall:flex-col tall:overflow-hidden tall:pb-0">
          <StepCard step={step} total={WIZARD_STEPS.length} title={current.name} line={current.line} titleRef={titleRef} />
          {/* The key starts each step at its top, where the card stays in place. On a high screen this box
              scrolls, so it carries the mark that a pager looks for to show a new page from its top. */}
          <div key={step} data-slot="pinned-body" className="grid min-w-0 content-start gap-pms-section tall:relative tall:-mx-1.5 tall:min-h-0 tall:flex-1 tall:overflow-y-auto tall:px-1.5 tall:pt-1.5 tall:pb-6">
            <WizardNotices step={step} removed={removed} title={failureTitle} message={message} notes={stepNotes} />
            <StepBody
              step={step}
              draft={draft}
              options={options}
              errors={errors}
              selectedEmployees={selectedEmployees}
              issues={edit?.issues}
              onEdit={change}
              onStep={goTo}
            />
          </div>
        </PinnedBody>
      </div>

      <WizardActions step={step} onStep={goTo} onContinue={goOn}>
        {step === REVIEW_STEP ? lastButtons() : saveButton}
      </WizardActions>

      <UnsavedChangesDialog
        open={isLeaving}
        onStay={() => setIsLeaving(false)}
        onLeave={() => {
          startOver();
          router.push(backHref);
        }}
      />
    </div>
  );
}
