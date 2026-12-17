"use client";

import { RequiredMark } from "@/components/atoms/required-mark";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { READ_ONLY_BOX_CLASS, WizardSection } from "@/features/review-cycles/components/wizard-section";
import type { CycleDraft } from "@/features/review-cycles/services/cycle-draft";

interface EvaluationComponentCardsProps {
  values: CycleDraft;
  onChange?: (change: Partial<CycleDraft>) => void;
  /** The review step: the cards show the choice and change nothing. */
  isReadOnly?: boolean;
  /** By field, shown under it. */
  errors?: Readonly<Record<string, string>>;
}

const COMPONENTS = [
  {
    choice: "usesGoals",
    weight: "goalsWeight",
    name: "Goals Performance",
    line: "Evaluate measurable objectives, KPIs, and accomplishments.",
  },
  {
    choice: "usesBehavioral",
    weight: "behavioralWeight",
    name: "Behavioral Performance",
    line: "Evaluate competencies, work behaviors, and professional skills.",
  },
] as const;

/** The first two cards of Evaluation Setup: what the cycle measures, and how much each part counts. */
export function EvaluationComponentCards({ values, onChange, errors = {}, isReadOnly }: EvaluationComponentCardsProps) {
  const chosen = COMPONENTS.filter((component) => values[component.choice]);
  const hasNone = chosen.length === 0;
  // With one component, it is the whole score: nothing to type.
  const isAlone = chosen.length === 1;
  const chosenClass = isReadOnly ? "border-border bg-muted" : "border-primary bg-(--pms-review-complete-surface) text-(color:--pms-ink-on-tint)";
  // The save refuses a cycle with no component: then the boxes are the wrong fields.
  const isRefused = hasNone && Boolean(errors.behavioralWeight);

  return (
    <>
      <WizardSection
        number={1}
        title="Evaluation Components"
        note="Choose which aspects of performance will be evaluated in this review cycle."
      >
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {COMPONENTS.map(({ choice, name, line }) => (
            <label
              key={choice}
              className={`flex min-h-pms-touch min-w-0 items-start gap-3 rounded-pms-card border p-4 ${isReadOnly ? "" : "cursor-pointer"} ${
                values[choice] ? chosenClass : "border-border"
              }`}
            >
              <Checkbox
                className={`mt-0.5 ${isReadOnly ? READ_ONLY_BOX_CLASS : ""}`}
                checked={values[choice]}
                disabled={isReadOnly}
                aria-labelledby={`cycle-${choice}-name`}
                aria-describedby={`cycle-${choice}-line`}
                aria-invalid={isRefused || undefined}
                onCheckedChange={(checked) => onChange?.({ [choice]: checked === true })}
              />
              <span className="grid min-w-0 gap-1">
                <span id={`cycle-${choice}-name`} className="text-pms-body font-semibold">
                  {name}
                </span>
                <span id={`cycle-${choice}-line`} className="text-pms-label">
                  {line}
                </span>
              </span>
            </label>
          ))}
        </div>
        {hasNone &&
          (isReadOnly ? (
            <p className="text-pms-body text-muted-foreground">No component is chosen.</p>
          ) : (
            <FieldError>Choose at least one component.</FieldError>
          ))}
      </WizardSection>

      <WizardSection
        number={2}
        title="Evaluation Weighting"
        note="Set the distribution of scores between the selected components."
      >
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {chosen.map(({ weight, name }) => {
            const id = `cycle-${weight}`;
            const error = isAlone ? undefined : errors[weight];
            return (
              <Field key={weight} data-invalid={Boolean(error)}>
                <FieldLabel htmlFor={id} className="gap-0 text-pms-label">
                  {name}{" "}
                  <span className="sr-only">weight, percent</span>
                  {!isReadOnly && <RequiredMark />}
                </FieldLabel>
                <div className="relative min-w-0">
                  <Input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    className="min-h-pms-touch rounded-pms-control pe-9 tabular-nums"
                    value={isAlone ? "100" : values[weight]}
                    readOnly={isAlone || isReadOnly}
                    aria-required={!isReadOnly}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    onChange={(event) => onChange?.({ [weight]: event.target.value })}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    %
                  </span>
                </div>
                <FieldError id={`${id}-error`}>{error}</FieldError>
              </Field>
            );
          })}
        </div>
      </WizardSection>
    </>
  );
}
