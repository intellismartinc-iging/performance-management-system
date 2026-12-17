"use client";

import { RequiredMark } from "@/components/atoms/required-mark";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import { VisibilityMatrix } from "@/features/review-cycles/components/visibility-matrix";
import { visibilityRows, type CycleDraft } from "@/features/review-cycles/services/cycle-draft";

/*
 * The fields that stood on the first step and are now on Assessment Workflow: the deadlines of the
 * goals (in the self card) and who reads the assessments.
 */

interface CycleDateFieldProps {
  /** The name of the field: its id is "cycle-{field}". */
  field: string;
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  onChange: (value: string) => void;
}

/** A calendar day of the cycle, with the date control of the browser. */
export function CycleDateField({ field, label, value, error, required, onChange }: CycleDateFieldProps) {
  const id = `cycle-${field}`;
  return (
    <Field data-invalid={Boolean(error)}>
      {/* gap-0: the required mark sits right after the label, with no space. */}
      <FieldLabel htmlFor={id} className="gap-0 text-pms-label">
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      <Input
        id={id}
        type="date"
        className="min-h-pms-touch rounded-pms-control"
        value={value}
        aria-required={required || undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

interface MovedFieldsProps {
  values: CycleDraft;
  onChange: (change: Partial<CycleDraft>) => void;
  /** By field, shown under it. */
  errors?: Readonly<Record<string, string>>;
}

/** The block of the self card (image 08): the report of the goals has its own two days. */
export function CycleDeadlineFields({ values, onChange, errors = {} }: MovedFieldsProps) {
  return (
    <div className="min-w-0 rounded-pms-control border border-border bg-muted p-4">
      <FieldSet className="min-w-0 gap-3">
        <FieldLegend className="mb-1 text-pms-table font-semibold">Goal Accomplishment & Verification</FieldLegend>
        <FieldDescription className="text-pms-label font-normal">
          Employees submit goal accomplishments, and managers verify them before the Manager Assessment.
        </FieldDescription>
        <div className="grid min-w-0 gap-4 md:grid-cols-2 [&_input]:bg-card">
          <CycleDateField
            field="accomplishmentDeadline"
            label="Employee Accomplishment Deadline (optional)"
            value={values.accomplishmentDeadline}
            error={errors.accomplishmentDeadline}
            onChange={(accomplishmentDeadline) => onChange({ accomplishmentDeadline })}
          />
          <CycleDateField
            field="verificationDeadline"
            label="Manager Verification Deadline"
            required
            value={values.verificationDeadline}
            error={errors.verificationDeadline}
            onChange={(verificationDeadline) => onChange({ verificationDeadline })}
          />
        </div>
      </FieldSet>
    </div>
  );
}

interface VisibilityFieldsProps {
  values: CycleDraft;
  onChange?: (change: Partial<CycleDraft>) => void;
  /** The review step: the boxes show the choice and change nothing. */
  isReadOnly?: boolean;
  error?: string;
}

export function CycleVisibilityFields({ values, onChange, isReadOnly, error }: VisibilityFieldsProps) {
  const rows = visibilityRows(values);
  return (
    <WizardSection
      title="Assessment Visibility"
      note="Choose who can view each submitted assessment after release. Whole-result scores require access to every stage."
    >
      <VisibilityMatrix rows={rows} onChange={isReadOnly ? undefined : (choice, field, checked) => {
        onChange?.({
          stageVisibility: [
            ...(values.stageVisibility ?? []).filter((stored) => !rows.some((row) => row.perspective === stored.perspective)),
            ...rows.map((row) => row.perspective === choice.perspective ? { ...row, [field]: checked } : row),
          ],
        });
      }} />
      <FieldError>{error}</FieldError>
      <label className="flex min-h-pms-touch items-center gap-2 text-pms-body">
        <Switch
          checked={values.earlierAnswersVisible}
          disabled={isReadOnly}
          onCheckedChange={(checked) => onChange?.({ earlierAnswersVisible: checked === true })}
        />
        Reviewers read the answers of earlier stages
      </label>
    </WizardSection>
  );
}
