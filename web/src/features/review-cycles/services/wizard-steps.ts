/** The sentence that the designs repeat on every step but the second. */
const STAGES_LINE =
  "Configure the sequential evaluation stages, deadlines, reviewers, and approval rules for this performance review cycle.";

/** The five steps of the cycle wizard: the name in the stepper and the line on the card of the step. */
export const WIZARD_STEPS = [
  { name: "Cycle Details", line: STAGES_LINE },
  { name: "Select Reviewees", line: "Select employees who will be included in this performance review." },
  { name: "Evaluation Setup", line: STAGES_LINE },
  { name: "Assessment Workflow", line: STAGES_LINE },
  { name: "Review & Launch", line: STAGES_LINE },
] as const;

export const WIZARD_STEP_NAMES: readonly string[] = WIZARD_STEPS.map((step) => step.name);
