import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import {
  REVIEW_STEP,
  STEP_ORDER,
  newCycleDraft,
  stepOfPath,
  toCycleRequest,
  type CycleDraft,
} from "@/features/review-cycles/services/cycle-draft";
import { LAUNCH_FAILED } from "@/features/review-cycles/services/launch-confirmation";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";

interface CycleWizardState {
  options: ReviewCycleOptionsDto;
  /** A saved draft that is edited. Left out for a new cycle. */
  edit?: { draft: CycleDraft; launchRefused?: boolean };
  onSave: (body: unknown) => Promise<{ message: string }>;
}

const SAVE_FAILED = "The cycle was not saved";
/** Fixed words: the address only says that a launch was refused, never why. */
const LAUNCH_REFUSED = "The draft is saved. Fix any problem listed below, then launch it from this step.";

type Issue = { path: readonly PropertyKey[]; code?: string; message: string };

/** The number of the step that owns the field of an issue. */
const stepNumberOf = (path: readonly PropertyKey[]) => STEP_ORDER.indexOf(stepOfPath(path)) + 1;

/**
 * The words under a field. The two weights are typed as percents, so the schema's words about
 * fractions do not fit them: a total of the wrong size is its own rule, and anything else is a value
 * that cannot be read. A date control holds a whole day or nothing, so a day that the schema cannot
 * read is an empty field.
 */
function wordsOf({ path, code, message }: Issue): string {
  if (path[0] === "goalsWeight" || path[0] === "behavioralWeight") {
    return code === "custom" ? "The weights must total 100%." : "Enter a whole number from 1 to 99.";
  }
  return message.startsWith("Invalid ISO") ? "This field is required." : message;
}

/** Keys of the issues by their path, for example "name" or "stages.1.deadline": the first message of each. */
function errorsOf(issues: readonly Issue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) errors[issue.path.join(".")] ??= wordsOf(issue);
  return errors;
}

/** The state of the cycle wizard: the draft, the step on screen, and what stops the next move. */
export function useCycleWizard({ options, edit, onSave }: CycleWizardState) {
  // A new cycle starts blank. A saved draft starts as saved, and a leave or a hide returns to that.
  const initialDraft = useMemo(() => edit?.draft ?? newCycleDraft(), [edit?.draft]);
  const [draft, setDraft] = useState<CycleDraft>(initialDraft);
  const launchRefused = edit?.launchRefused === true;
  const firstStep = launchRefused ? REVIEW_STEP : 1;
  const firstTitle = launchRefused ? LAUNCH_FAILED : SAVE_FAILED;
  const firstMessage = launchRefused ? LAUNCH_REFUSED : "";
  const [step, setStep] = useState(firstStep);
  // A saved draft has been through every step, so HR may open any of them.
  const firstFurthest = edit ? REVIEW_STEP : 1;
  const [furthest, setFurthest] = useState(firstFurthest);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState(firstMessage);
  const [failureTitle, setFailureTitle] = useState(firstTitle);
  const [refusals, setRefusals] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isDirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);
  useUnsavedChangesWarning(isDirty);

  /** Next keeps a page that the user left, hidden. A return must show a blank wizard, as the template builders do. */
  const startOver = useCallback(() => {
    setDraft(initialDraft);
    setStep(firstStep);
    setFurthest(firstFurthest);
    setErrors({});
    setMessage(firstMessage);
    setFailureTitle(firstTitle);
    setIsLeaving(false);
  }, [initialDraft, firstStep, firstFurthest, firstMessage, firstTitle]);
  useEffect(() => startOver, [startOver]);

  // What the save would refuse, by the shared schema: a step is checked before Continue leaves it.
  const checked = toCycleRequest(draft, options);
  const problems = checked.success ? [] : checked.error.issues;
  const invalidSteps = new Set(problems.map((issue) => stepNumberOf(issue.path)));

  function change(changes: Partial<CycleDraft>) {
    setDraft((current) => ({ ...current, ...changes }));
    setErrors({});
    setMessage("");
  }

  function goTo(target: number) {
    setStep(target);
    setFurthest((current) => Math.max(current, target));
  }

  /** Shows the problems on the step that owns the first of them. */
  function showProblems(issues: readonly Issue[]) {
    setErrors(errorsOf(issues));
    setStep(stepNumberOf(issues[0]?.path ?? []));
    setRefusals((count) => count + 1);
  }

  function goOn() {
    const own = problems.filter((issue) => stepNumberOf(issue.path) === step);
    if (own.length > 0) showProblems(own);
    else goTo(step + 1);
  }

  /** True when the draft passes the shared schema. Else it shows what is wrong. */
  function isReady() {
    if (!checked.success) showProblems(problems);
    return checked.success;
  }

  /** Shows what did not happen. The words come from the action: a success redirects. */
  function fail(title: string, text: string) {
    setFailureTitle(title);
    setMessage(text);
    setRefusals((count) => count + 1);
  }

  /** Runs a launch or a cancel. It redirects on success, so a result here is the message of a refusal. */
  function run(job: () => Promise<{ message: string }>, title: string) {
    startTransition(async () => {
      const outcome = await job();
      fail(title, outcome.message);
    });
  }

  function save() {
    if (!checked.success) return showProblems(problems);
    setErrors({});
    setMessage("");
    startTransition(async () => {
      // A success redirects, so a result here is always a failure message.
      const outcome = await onSave(checked.data);
      fail(SAVE_FAILED, outcome.message);
      setStep(REVIEW_STEP);
    });
  }

  return {
    draft,
    initialDraft,
    step,
    furthest,
    errors,
    message,
    failureTitle,
    refusals,
    isPending,
    isDirty,
    isLeaving,
    setIsLeaving,
    invalidSteps,
    checked,
    change,
    goTo,
    goOn,
    save,
    run,
    isReady,
    startOver,
  };
}
