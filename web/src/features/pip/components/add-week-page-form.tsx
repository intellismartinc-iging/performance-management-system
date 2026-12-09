"use client";

import type { ImprovementPlanDto } from "@pms/shared-types";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { FormSelect } from "@/components/molecules/form-select";
import { Button } from "@/components/ui/button";
import { PipFormPage } from "@/features/pip/components/pip-form-page";
import { PlanningWeekFields } from "@/features/pip/components/planning-week-fields";
import { ResultAlert } from "@/features/pip/components/result-alert";
import { planWeek, type PipActionResult } from "@/features/pip/services/pip-actions";
import { EMPTY_WEEK, weekRequestOf } from "@/features/pip/services/plan-forms";
import { indicatorName } from "@/features/pip/services/plan-title";

const NEW_SOURCE = "new-source";

interface AddWeekPageFormProps {
  plan: Pick<ImprovementPlanDto, "planId" | "weeks" | "sources">;
  employee: string;
  backHref: string;
  selectedFollowUp?: string;
}

export function AddWeekPageForm({ plan, employee, backHref, selectedFollowUp }: AddWeekPageFormProps) {
  const formId = useId();
  const router = useRouter();
  const sources = plan.sources.flatMap((source, index) => source.coveredByWeekId || source.exclusionReason ? []
    : [{ value: source.sourceId, label: source.indicatorName ?? indicatorName(index) }]);
  const followUps = plan.weeks.filter((week) => !plan.weeks.some((next) => next.followUpOfWeekId === week.weekId));
  const choices = [
    ...(sources.length ? [{ value: NEW_SOURCE, label: "Cover a failed indicator" }] : []),
    ...followUps.map((week) => ({ value: week.weekId, label: `Follow up: ${week.focus ?? week.startDate}` })),
  ];
  const [selection, setSelection] = useState(selectedFollowUp ?? choices[0]?.value ?? "");
  const [week, setWeek] = useState(EMPTY_WEEK);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<PipActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const followUp = followUps.find(({ weekId }) => weekId === selection);

  function submit() {
    if (isPending || saved || !selection) return;
    const checked = weekRequestOf(followUp ? { ...week, sourceId: followUp.sourceId ?? "" } : week, followUp?.weekId ?? null);
    const fieldErrors = { ...checked.errors };
    if (!followUp && !week.sourceId) fieldErrors.sourceId = "Choose the indicator this week covers.";
    if (!checked.body || Object.keys(fieldErrors).length > 0) {
      setResult({ message: "Check the highlighted fields.", fieldErrors, blockers: [] });
      return;
    }
    const body = checked.body;
    startTransition(async () => {
      const result = await planWeek(plan.planId, body);
      setResult(result);
      if (!result.message) {
        setSaved(true);
        router.replace(backHref);
      }
    });
  }

  return (
    <PipFormPage title="Add Weekly Section" description={`${employee} · Existing assessments will be retained.`} backHref={backHref}
      action={<Button type="submit" form={formId} className="min-h-pms-touch" disabled={isPending || saved || !selection}>Add Weekly Section</Button>}>
      <form id={formId} noValidate className="grid gap-4"
        onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <ResultAlert result={result} />
        {choices.length > 0 ? (
          <section className="min-w-0 rounded-pms-card border border-border bg-card" aria-labelledby="new-pip-week">
            <h2 id="new-pip-week" className="border-b border-border p-5 text-pms-card-title">Week {plan.weeks.length + 1}</h2>
            {choices.length > 1 && <div className="px-5 pt-5">
              <FormSelect label="Weekly Section Type" value={selection} options={choices} onChange={setSelection} />
            </div>}
            {choices.length === 1 && followUp && <p className="px-5 pt-5 text-pms-table">Follow up: {followUp.focus ?? followUp.startDate}</p>}
            <PlanningWeekFields week={week} sources={sources} errors={result?.fieldErrors ?? {}} onChange={setWeek}
              sourceRequired={!followUp} followUp={Boolean(followUp)} />
          </section>
        ) : <p role="status" className="text-pms-table">There are no indicators or weeks eligible for a new section.</p>}
      </form>
    </PipFormPage>
  );
}
