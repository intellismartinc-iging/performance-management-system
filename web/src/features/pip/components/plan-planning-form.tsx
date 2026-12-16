"use client";

import { savePipPlanningRequestSchema, type ImprovementPlanDto, type SavePipPlanningRequestDto } from "@pms/shared-types";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ReactNode } from "react";

import { FormField } from "@/components/molecules/form-field";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PIP_FORM_CARD_CLASS, PipFormPage } from "@/features/pip/components/pip-form-page";
import { PlanningWeekFields } from "@/features/pip/components/planning-week-fields";
import { ResultAlert } from "@/features/pip/components/result-alert";
import { savePlanning, type PipActionResult } from "@/features/pip/services/pip-actions";
import { draftOf, EMPTY_WEEK, editedWeekFields, weekRequestOf, type WeekDraft } from "@/features/pip/services/plan-forms";
import { indicatorName } from "@/features/pip/services/plan-title";
import type { PlanSourceFacts } from "@/features/pip/services/source-facts";
import { withoutProblems } from "@/utils/form-problems";

type EditablePlan = ImprovementPlanDto & { state: SavePipPlanningRequestDto["expected"]["state"] };
interface WeekEntry { key: string; weekId: string | null; fields: WeekDraft }
const FIRST_WEEK = "first-week";
/** The sentence over the form while a field is wrong: it goes with the last wrong field. */
const CHECK_FIELDS = "Check the highlighted fields.";

interface PlanPlanningFormProps {
  plan: Pick<EditablePlan, "planId" | "state" | "title" | "enrollmentReason" | "weeks" | "linkedEvaluationName" | "linkedEvaluationSnapshotId"> & { sources: PlanSourceFacts[] };
  employee: string;
  backHref: string;
  coverage: ReactNode;
}

export function PlanPlanningForm({ plan, employee, backHref, coverage }: PlanPlanningFormProps) {
  const formId = useId();
  const router = useRouter();
  const [details, setDetails] = useState({ title: plan.title ?? "", enrollmentReason: plan.enrollmentReason ?? "" });
  const [weeks, setWeeks] = useState<WeekEntry[]>(() => plan.weeks.length > 0
    ? plan.weeks.map((week) => ({ key: week.weekId, weekId: week.weekId, fields: draftOf(week) }))
    : [{ key: FIRST_WEEK, weekId: null, fields: EMPTY_WEEK }]);
  const [open, setOpen] = useState<string[]>(() => weeks.slice(0, 1).map(({ key }) => key));
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<PipActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const errors = result?.fieldErrors ?? {};

  // A field that has a value no longer holds the error of the empty one.
  function clear(edited: readonly string[]) {
    setResult((current) => current && withoutProblems(current, edited, [CHECK_FIELDS]));
  }

  function addWeek() {
    const key = crypto.randomUUID();
    setWeeks((current) => [...current, { key, weekId: null, fields: EMPTY_WEEK }]);
    setOpen((current) => [...current, key]);
  }

  function submit() {
    if (isPending || saved) return;
    const fieldErrors: Record<string, string> = {};
    if (!details.title.trim()) fieldErrors.title = "Enter a plan title.";
    if (!details.enrollmentReason.trim()) fieldErrors.enrollmentReason = "Enter an enrollment reason.";
    const entries = weeks.flatMap(({ key, weekId, fields }, index) => {
      if (weeks.length === 1 && key === FIRST_WEEK && fields === EMPTY_WEEK) return [];
      const checked = weekRequestOf(fields, null);
      if (checked.body) return [{ weekId, week: checked.body }];
      for (const [field, message] of Object.entries(checked.errors)) fieldErrors[`weeks.${index}.week.${field}`] = message;
      return [];
    });
    const checked = savePipPlanningRequestSchema.safeParse({
      ...details, weeks: entries,
      expected: { state: plan.state, title: plan.title, enrollmentReason: plan.enrollmentReason,
        weeks: plan.weeks.map(({ weekId, updatedAt }) => ({ weekId, updatedAt })) },
    });
    if (!checked.success) {
      for (const issue of checked.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    }
    if (!checked.success || Object.keys(fieldErrors).length > 0) {
      setOpen(weeks.map(({ key }) => key));
      setResult({ message: CHECK_FIELDS, fieldErrors, blockers: [] });
      return;
    }
    startTransition(async () => {
      const result = await savePlanning(plan.planId, checked.data);
      setResult(result);
      if (result.message) {
        setOpen(weeks.map(({ key }) => key));
      } else {
        setSaved(true);
        router.replace(backHref);
      }
    });
  }

  return (
    <PipFormPage title="PIP Planning" description={`${employee} · Declare one measured focus per weekly section.`} backHref={backHref}
      action={<Button type="submit" form={formId} className="min-h-pms-touch" disabled={isPending || saved}>
        {plan.state === "draft" ? "Save Planning Draft" : "Update Plan"}
      </Button>}>
      <form id={formId} noValidate className="grid min-w-0 gap-5"
        onSubmit={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          submit();
        }}>
        <ResultAlert result={result} />
        <section aria-labelledby="pip-plan-details" className={PIP_FORM_CARD_CLASS}>
          <h2 id="pip-plan-details" className="text-pms-card-title">Plan Details</h2>
          <FormField label="Plan Title" required error={errors.title}>
            {(control) => <Input {...control} className="min-h-pms-touch rounded-pms-control" value={details.title}
              placeholder="Enter plan title" onChange={(event) => { clear(["title"]); setDetails({ ...details, title: event.currentTarget.value }); }} />}
          </FormField>
          {plan.linkedEvaluationSnapshotId && <div className="grid gap-1">
            <p className="text-pms-label text-muted-foreground">Source KPI Evaluation</p>
            <p className="text-pms-table">{plan.linkedEvaluationName ?? "Linked evaluation"}</p>
          </div>}
          <FormField label="Enrollment Reason" required error={errors.enrollmentReason}>
            {(control) => <Textarea {...control} rows={3} value={details.enrollmentReason} placeholder="Enter description"
              onChange={(event) => { clear(["enrollmentReason"]); setDetails({ ...details, enrollmentReason: event.currentTarget.value }); }} />}
          </FormField>
        </section>
        {coverage}
        <Accordion multiple value={open} onValueChange={setOpen} className="gap-5">
          {weeks.map((entry, index) => {
            const prefix = `weeks.${index}.week.`;
            const weekErrors = Object.fromEntries(Object.entries(errors)
              .filter(([field]) => field.startsWith(prefix)).map(([field, message]) => [field.slice(prefix.length), message]));
            const options = plan.sources.flatMap((source, sourceIndex) => source.exclusionReason
              || weeks.some((other) => other.key !== entry.key && other.fields.sourceId === source.sourceId)
              ? [] : [{ value: source.sourceId, label: source.indicatorName ?? indicatorName(sourceIndex) }]);
            return (
              <AccordionItem key={entry.key} value={entry.key} className="min-w-0 rounded-pms-card border border-border bg-card">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:px-5">
                  <AccordionTrigger className="min-h-pms-touch items-center justify-start gap-3 px-1 py-2 hover:no-underline **:data-[slot=accordion-trigger-icon]:order-first **:data-[slot=accordion-trigger-icon]:ml-0">
                    <span className="text-pms-card-title">Week {index + 1}</span>
                  </AccordionTrigger>
                  <Button type="button" variant="outline" disabled={isPending || saved}
                    className="min-h-pms-touch border-(color:--pms-review-alert-accent)/30 bg-(--pms-review-alert-surface) text-(color:--pms-review-alert-ink) hover:bg-(--pms-review-alert-surface) hover:text-(color:--pms-review-alert-ink) hover:brightness-95 dark:bg-(--pms-review-alert-surface) dark:hover:bg-(--pms-review-alert-surface)"
                    aria-label={`Remove Week ${index + 1}`} onClick={() => {
                      setWeeks((current) => current.filter(({ key }) => key !== entry.key));
                      setOpen((current) => current.filter((key) => key !== entry.key));
                    }}>
                    <Trash2Icon aria-hidden="true" /> Remove Week
                  </Button>
                </div>
                <AccordionContent className="border-t border-border pb-0">
                  <PlanningWeekFields week={entry.fields} sources={options} errors={weekErrors}
                    onChange={(fields) => {
                      clear(editedWeekFields(entry.fields, fields).map((field) => `${prefix}${field}`));
                      setWeeks((current) => current.map((week) => week.key === entry.key ? { ...week, fields } : week));
                    }} />
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        <Button type="button" variant="outline" onClick={addWeek} disabled={isPending || saved}
          className="min-h-pms-touch w-full rounded-pms-control border-primary/60 bg-card font-semibold text-primary hover:border-primary hover:bg-primary/5 hover:text-primary dark:border-primary/60 dark:bg-card dark:hover:border-primary dark:hover:bg-primary/10">
          <PlusIcon aria-hidden="true" /> Add Weekly Section
        </Button>
      </form>
    </PipFormPage>
  );
}
