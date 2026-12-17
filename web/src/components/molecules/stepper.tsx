"use client";

import { CheckIcon } from "lucide-react";

interface StepperProps {
  /** Accessible name of the navigation, for example "Review cycle setup". */
  label: string;
  steps: readonly string[];
  /** 1-based. */
  currentStep: number;
  /** Highest step the user may jump to, 1-based. */
  furthestStep: number;
  /** Steps that hold a problem, 1-based: they are not shown as done. */
  invalidSteps?: ReadonlySet<number>;
  onStepChange: (step: number) => void;
}

type StepState = "current" | "done" | "open";

const BOX_CLASS: Record<StepState, string> = {
  current: "border-primary bg-(--pms-review-complete-surface) font-semibold text-(color:--pms-ink-on-tint) ring-1 ring-primary",
  done: "border-(--pms-review-assigned-border) bg-(--pms-review-assigned-surface) text-(color:--pms-review-assigned-ink)",
  open: "border-border bg-muted text-muted-foreground enabled:hover:border-primary",
};

const MARK_CLASS: Record<StepState, string> = {
  current: "bg-primary text-primary-foreground",
  done: "bg-(--pms-review-assigned-ink) text-(color:--pms-review-assigned-surface)",
  open: "bg-border text-foreground",
};

/*
 * One box for each step, with a line between them. Where the stepper is narrower than 56rem the
 * boxes show their numbers only, and keep their names for screen readers: five names would break
 * in the middle of a word, and the card under the stepper names the current step. The width is that
 * of the stepper, not of the screen, because the sidebar takes some of the screen.
 */
export function Stepper({ label, steps, currentStep, furthestStep, invalidSteps, onStepChange }: StepperProps) {
  function stateOf(step: number): StepState {
    if (step === currentStep) return "current";
    return step < furthestStep && !invalidSteps?.has(step) ? "done" : "open";
  }

  return (
    <nav aria-label={label} className="@container">
      <ol className="flex gap-2 @4xl:gap-5">
        {steps.map((stepLabel, index) => {
          const step = index + 1;
          const state = stateOf(step);
          const isCurrent = state === "current";
          return (
            <li
              key={stepLabel}
              className="relative min-w-0 flex-1 @4xl:before:absolute @4xl:before:top-1/2 @4xl:before:right-full @4xl:before:h-px @4xl:before:w-5 @4xl:before:bg-border @4xl:first:before:hidden"
            >
              <button
                type="button"
                className={`flex min-h-pms-touch w-full min-w-0 items-center justify-center gap-2 rounded-pms-control border px-1 text-left text-pms-label transition-colors duration-(--pms-motion-feedback) disabled:cursor-not-allowed motion-reduce:transition-none @4xl:justify-start @4xl:px-3 ${BOX_CLASS[state]}`}
                aria-current={isCurrent ? "step" : undefined}
                disabled={step > furthestStep}
                onClick={() => onStepChange(step)}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full tabular-nums ${MARK_CLASS[state]}`}
                >
                  {state === "done" ? <CheckIcon aria-hidden="true" className="size-4" /> : step}
                </span>
                <span className="min-w-0 wrap-break-word sr-only @4xl:not-sr-only">{stepLabel}</span>
                {state === "done" && <span className="sr-only"> (completed)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
