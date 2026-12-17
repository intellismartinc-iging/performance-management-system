"use client";

import { Stepper } from "@/components/molecules/stepper";
import { WIZARD_STEP_NAMES } from "@/features/review-cycles/services/wizard-steps";

interface CycleSetupStepperProps {
  currentStep: number;
  furthestStep: number;
  /** Steps with a field that the save would refuse: they are not shown as done. */
  invalidSteps?: ReadonlySet<number>;
  onStepChange: (step: number) => void;
}

export function CycleSetupStepper(props: CycleSetupStepperProps) {
  return <Stepper label="Review cycle setup" steps={WIZARD_STEP_NAMES} {...props} />;
}
