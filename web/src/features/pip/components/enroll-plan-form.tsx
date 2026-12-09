"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";

import { FormField } from "@/components/molecules/form-field";
import { FormSelect } from "@/components/molecules/form-select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PIP_FORM_CARD_CLASS, PipFormPage } from "@/features/pip/components/pip-form-page";
import { enrollPlan, getEnrollmentEvaluations } from "@/features/pip/services/pip-actions";
import { enrollRequestOf, type EnrollDraft } from "@/features/pip/services/plan-forms";
import { planningHref } from "@/features/pip/services/planning-links";
import { withoutFieldErrors } from "@/utils/form-problems";

interface EnrollPlanFormProps {
  employees: readonly { employeeId: string; name: string }[];
}

const EMPTY: EnrollDraft = { employeeId: "", title: "", enrollmentReason: "" };
const NO_EVALUATION = "none";

export function EnrollPlanForm({ employees }: EnrollPlanFormProps) {
  const formId = useId();
  const router = useRouter();
  const [values, setValues] = useState<EnrollDraft>(EMPTY);
  const [snapshotId, setSnapshotId] = useState(NO_EVALUATION);
  const [evaluation, setEvaluation] = useState<{ employeeId: string; result: Awaited<ReturnType<typeof getEnrollmentEvaluations>> }>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(false);
  const [isPending, startTransition] = useTransition();
  // A field that has a value no longer holds the error of the empty one.
  const clearError = (name: string) => setErrors((current) => withoutFieldErrors(current, [name]));
  const set = (name: keyof EnrollDraft) => (value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    clearError(name);
  };
  const employeeId = values.employeeId;
  const result = evaluation?.employeeId === employeeId ? evaluation.result : undefined;

  useEffect(() => {
    if (!employeeId) return;
    let isCurrent = true;
    void getEnrollmentEvaluations(employeeId).then(
      (result) => { if (isCurrent) setEvaluation({ employeeId, result }); },
      () => { if (isCurrent) setEvaluation({ employeeId, result: { kind: "unavailable" } }); },
    );
    return () => { isCurrent = false; };
  }, [employeeId]);

  function submit() {
    if (isPending || created) return;
    const checked = enrollRequestOf(values, snapshotId === NO_EVALUATION ? null : snapshotId);
    setErrors(checked.errors ?? {});
    setMessage("");
    if (!checked.body) return;
    const body = checked.body;
    startTransition(async () => {
      const result = await enrollPlan(body);
      setErrors(result.fieldErrors);
      setMessage(result.message ?? "");
      if (result.planId || result.created) setCreated(true);
      if (result.planId) router.replace(planningHref(result.planId));
    });
  }

  return (
    <PipFormPage title="Manual PIP Enrollment" description="Document the need, then declare a weekly improvement plan."
      backHref="/pip" backLabel="Back to PIP"
      action={<Button type="submit" form={formId} className="min-h-pms-touch" disabled={isPending || created || employees.length === 0}>
        Enroll and Plan
      </Button>}>
      <form id={formId} noValidate className={PIP_FORM_CARD_CLASS}
        onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <h2 className="text-pms-card-title">General Information</h2>
        {message && <Alert variant="destructive"><AlertDescription>{message}</AlertDescription></Alert>}
        {employees.length === 0 && <p role="status" className="text-pms-table">No employees are available for enrollment.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect label="Employee" required placeholder="Select employee"
            value={employeeId || null} options={employees.map((person) => ({ value: person.employeeId, label: person.name }))}
            onChange={(value) => { setSnapshotId(NO_EVALUATION); set("employeeId")(value); }} error={errors.employeeId} />
          <FormSelect label="Source KPI Evaluation" value={snapshotId === NO_EVALUATION ? null : snapshotId}
            disabled={!employeeId || result?.kind !== "ok"}
            placeholder="Select source KPI evaluation"
            isLoading={Boolean(employeeId && !result)}
            description={result && result.kind !== "ok" ? "Released evaluations are unavailable." : undefined}
            options={[{ value: NO_EVALUATION, label: "No source evaluation" }, ...(result?.kind === "ok"
              ? result.data.map(({ snapshotId, name }) => ({ value: snapshotId, label: name })) : [])]}
            onChange={(value) => { setSnapshotId(value); clearError("linkedEvaluationSnapshotId"); }} error={errors.linkedEvaluationSnapshotId} />
        </div>
        <FormField label="Plan Title" required error={errors.title}>
          {(control) => <Input {...control} className="min-h-pms-touch rounded-pms-control" placeholder="Enter plan title"
            value={values.title} onChange={(event) => set("title")(event.currentTarget.value)} />}
        </FormField>
        <FormField label="Enrollment Reason" required error={errors.enrollmentReason}>
          {(control) => <Textarea {...control} rows={3} placeholder="Enter description" value={values.enrollmentReason}
            onChange={(event) => set("enrollmentReason")(event.currentTarget.value)} />}
        </FormField>
      </form>
    </PipFormPage>
  );
}
