import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { REVIEW_STEP } from "@/features/review-cycles/services/cycle-draft";

interface WizardActionsProps {
  step: number;
  onStep: (step: number) => void;
  /** Moves to the next step, after a check of this one. */
  onContinue: () => void;
  /** Save as Draft, and on the last step the ways on beside it. */
  children: ReactNode;
}

const BUTTON_CLASS = "min-h-pms-touch rounded-pms-control";

interface SaveDraftButtonProps {
  isPending: boolean;
  /** True on a last step that has no other way on. */
  isPrimary: boolean;
  onSave: () => void;
}

export function SaveDraftButton({ isPending, isPrimary, onSave }: SaveDraftButtonProps) {
  return (
    <Button type="button" variant={isPrimary ? "default" : "outline"} className={BUTTON_CLASS} disabled={isPending} onClick={onSave}>
      {isPending ? "Saving…" : "Save as Draft"}
    </Button>
  );
}

/** The footer of the wizard: Back at the start, and Save as Draft and the way on at the end. */
export function WizardActions({ step, onStep, onContinue, children }: WizardActionsProps) {
  return (
    <div
      data-slot="wizard-footer"
      className="sticky bottom-0 z-10 flex shrink-0 flex-wrap items-start gap-2 border-t border-border bg-background px-pms-gutter py-3"
    >
      {step > 1 && (
        <Button type="button" variant="outline" className={BUTTON_CLASS} onClick={() => onStep(step - 1)}>
          <ArrowLeftIcon aria-hidden="true" />
          Back
        </Button>
      )}
      <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2 text-right">
        {children}
        {step !== REVIEW_STEP && (
          <Button type="button" className={BUTTON_CLASS} onClick={onContinue}>
            Continue
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
