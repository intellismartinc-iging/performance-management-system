"use client";

import { KPI_DIRECTIONS } from "@pms/shared-types";

import { FormField } from "@/components/molecules/form-field";
import { FormSelect } from "@/components/molecules/form-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { KPI_DIRECTION_LABELS } from "@/constants/domain-labels";
import { weekEndOf, type WeekDraft } from "@/features/pip/services/plan-forms";

const NONE = "none";
const INPUT = "min-h-pms-touch rounded-pms-control";
const TEXT_FIELDS = [
  { key: "goalDescription", label: "Improvement Goal", required: true },
  { key: "actions", label: "Actions and Deliverables", required: false },
  { key: "support", label: "Manager Support / Resources", required: false },
] as const;

interface PlanningWeekFieldsProps {
  week: WeekDraft;
  sources: readonly { value: string; label: string }[];
  errors: Record<string, string>;
  onChange: (week: WeekDraft) => void;
  sourceRequired?: boolean;
  followUp?: boolean;
}

export function PlanningWeekFields({ week, sources, errors, onChange, sourceRequired, followUp }: PlanningWeekFieldsProps) {
  const set = (key: keyof WeekDraft) => (value: string) => onChange({ ...week, [key]: value });
  return (
    <div className="grid gap-5 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Section Title" required error={errors.focus}>
          {(control) => <Input {...control} className={INPUT} value={week.focus}
            placeholder="Enter section title" onChange={(event) => set("focus")(event.currentTarget.value)} />}
        </FormField>
        {!followUp && (
          <FormSelect label="Focus Indicator" required={sourceRequired} value={week.sourceId || (sourceRequired ? null : NONE)}
            placeholder="Select focus indicator" error={errors.sourceId}
            options={sourceRequired ? sources : [{ value: NONE, label: "No indicator" }, ...sources]}
            onChange={(value) => set("sourceId")(value === NONE ? "" : value)} />
        )}
        <FormField label="Week Start" required error={errors.startDate ?? errors.endDate}>
          {(control) => <Input {...control} className={INPUT} type="date" value={week.startDate}
            onChange={(event) => set("startDate")(event.currentTarget.value)} />}
        </FormField>
        <FormField label="Week Ending">
          {(control) => <Input {...control} className={INPUT} type="date" value={weekEndOf(week.startDate) ?? ""} readOnly aria-readonly="true" />}
        </FormField>
        <FormField label="Target Value" required error={errors.targetValue}>
          {(control) => <Input {...control} className={INPUT} type="number" min={0} step="any" inputMode="decimal"
            value={week.targetValue} onChange={(event) => set("targetValue")(event.currentTarget.value)} />}
        </FormField>
        <FormField label="Measurement Unit" required error={errors.unit}>
          {(control) => <Input {...control} className={INPUT} value={week.unit} placeholder="Enter measurement unit"
            onChange={(event) => set("unit")(event.currentTarget.value)} />}
        </FormField>
        <FormSelect label="Direction" required value={week.direction || null} error={errors.direction}
          options={KPI_DIRECTIONS.map((value) => ({ value, label: KPI_DIRECTION_LABELS[value] }))}
          onChange={set("direction")} />
      </div>
      {TEXT_FIELDS.map(({ key, label, required }) => (
        <FormField key={key} label={label} required={required} error={errors[key]}>
          {(control) => <Textarea {...control} rows={3} placeholder="Enter description" value={week[key]}
            onChange={(event) => set(key)(event.currentTarget.value)} />}
        </FormField>
      ))}
      {followUp && <FormField label="Reason for Follow-up" required error={errors.followUpReason}>
        {(control) => <Textarea {...control} rows={3} value={week.followUpReason}
          onChange={(event) => set("followUpReason")(event.currentTarget.value)} />}
      </FormField>}
    </div>
  );
}
