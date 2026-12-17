"use client";

import { MAX_CYCLE_DESCRIPTION_LENGTH, REVIEW_TYPES, type ReviewType } from "@pms/shared-types";

import { RequiredMark } from "@/components/atoms/required-mark";
import { FormSelect } from "@/components/molecules/form-select";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { REVIEW_TYPE_LABELS } from "@/constants/domain-labels";
import { CycleDateField } from "@/features/review-cycles/components/cycle-moved-fields";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";

export interface CycleDetails {
  name: string;
  reviewType: ReviewType;
  evaluationStart: string;
  evaluationEnd: string;
  assessmentStart: string;
  description: string;
}

interface CycleDetailsFormProps {
  values: CycleDetails;
  /** The field that changed, with its new value. The wizard holds the draft. */
  onChange: (change: Partial<CycleDetails>) => void;
  /** By field: the message of a field, shown under it. */
  errors?: Partial<Record<keyof CycleDetails, string>>;
}

const REVIEW_TYPE_OPTIONS = REVIEW_TYPES.map((value) => ({
  value,
  label: REVIEW_TYPE_LABELS[value],
}));

/** The first step of the wizard: what the cycle is, the period it evaluates, and when it is assessed. */
export function CycleDetailsForm({ values, onChange, errors = {} }: CycleDetailsFormProps) {
  function dateField(field: "evaluationStart" | "evaluationEnd" | "assessmentStart", label: string) {
    return (
      <CycleDateField
        field={field}
        label={label}
        required
        value={values[field]}
        error={errors[field]}
        onChange={(value) => onChange({ [field]: value })}
      />
    );
  }

  return (
    <div className="grid min-w-0 gap-pms-section">
      <WizardSection title="Basic Information">
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="cycle-name" className="gap-0 text-pms-label">
              Cycle Name
              <RequiredMark />
            </FieldLabel>
            <Input
              id="cycle-name"
              maxLength={120}
              placeholder="Enter cycle name"
              className="min-h-pms-touch rounded-pms-control"
              value={values.name}
              aria-required
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "cycle-name-error" : undefined}
              onChange={(event) => onChange({ name: event.target.value })}
            />
            <FieldError id="cycle-name-error">{errors.name}</FieldError>
          </Field>
          <FormSelect
            label="Review Type"
            required
            value={values.reviewType}
            options={REVIEW_TYPE_OPTIONS}
            onChange={(reviewType) => onChange({ reviewType })}
            error={errors.reviewType}
          />
        </div>
        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="cycle-description" className="text-pms-label">
            Description (optional)
          </FieldLabel>
          <Textarea
            id="cycle-description"
            maxLength={MAX_CYCLE_DESCRIPTION_LENGTH}
            placeholder="Enter description"
            value={values.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "cycle-description-error" : undefined}
            onChange={(event) => onChange({ description: event.target.value })}
          />
          <FieldError id="cycle-description-error">{errors.description}</FieldError>
        </Field>
      </WizardSection>

      <WizardSection title="Evaluation Period" note="The period of employee performance being evaluated.">
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {dateField("evaluationStart", "Evaluation Start Date")}
          {dateField("evaluationEnd", "Evaluation End Date")}
        </div>
      </WizardSection>

      <WizardSection
        title="Assessment Schedule"
        note="The first stage opens on this date. The final deadline comes from the last stage in Step 4. Dates are in Asia/Manila time."
      >
        <div className="grid min-w-0 gap-4 md:grid-cols-2">{dateField("assessmentStart", "Assessment Start Date")}</div>
      </WizardSection>
    </div>
  );
}
