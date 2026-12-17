"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, EyeIcon, SlidersHorizontalIcon } from "lucide-react";
import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { FormSelect } from "@/components/molecules/form-select";
import { Button, buttonVariants } from "@/components/ui/button";
import { matchKpi, type KpiMatch } from "@/features/review-cycles/services/cycle-draft";
import {
  customizedCount,
  positionKey,
  templateOptions,
  type PositionGroup,
  type TemplateChoices,
} from "@/features/review-cycles/services/position-assignments";

const ACTION_CLASS = "min-h-pms-touch rounded-pms-control";
/** The choice of a person who follows the position. */
const FOLLOW_POSITION = "";
/** A long template name wraps: its version stands at the end, and must be read. */
const WRAP_CLASS = "data-[size=default]:h-auto text-start whitespace-normal *:data-[slot=select-value]:line-clamp-2";

interface TemplateSlotProps {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string | null;
  /** The page of the chosen template, or null when none is chosen. */
  previewHref: string | null;
  /** What the preview opens, for people who do not see which select it stands beside. */
  previewWords: string;
  /** True when there is nothing to choose. */
  isFixed: boolean;
  onChange: (templateId: string) => void;
}

function TemplateSlot({ label, options, value, previewHref, previewWords, isFixed, onChange }: TemplateSlotProps) {
  const preview = (
    <>
      <EyeIcon aria-hidden="true" />
      Preview Template <span className="sr-only">{previewWords}</span>
    </>
  );
  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <FormSelect
        label={label}
        required
        value={value}
        options={options}
        placeholder="Select template"
        className={WRAP_CLASS}
        disabled={isFixed}
        onChange={onChange}
      />
      {previewHref ? (
        // A new tab: the wizard keeps what HR typed.
        <Link href={previewHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", className: ACTION_CLASS })}>
          {preview}
        </Link>
      ) : (
        <Button type="button" variant="outline" disabled className={ACTION_CLASS}>
          {preview}
        </Button>
      )}
    </div>
  );
}

/** The published templates that the server accepts for a position. */
function matchesOf(match: KpiMatch): ReviewCycleOptionsDto["kpiTemplates"] {
  if (match.kind === "matched") return [match.template];
  return match.kind === "choose" ? match.templates : [];
}

function noMatchWords(position: string | null): string {
  return position === null
    ? "No position, so no KPI goal template can match."
    : `No published template for the position ${position}.`;
}

const reviewees = (count: number) => (count === 1 ? "1 reviewee" : `${count} reviewees`);

interface PositionTemplateCardProps {
  group: PositionGroup;
  kpiTemplates: ReviewCycleOptionsDto["kpiTemplates"];
  behavioralTemplates: ReviewCycleOptionsDto["behavioralTemplates"];
  choices: TemplateChoices;
  onChange: (choices: TemplateChoices) => void;
  usesGoals: boolean;
  usesBehavioral: boolean;
}

/** The templates of one position, and the KPI choice of each of its people where there is one to make. */
export function PositionTemplateCard(props: PositionTemplateCardProps) {
  const { group, kpiTemplates, behavioralTemplates, choices, onChange, usesGoals, usesBehavioral } = props;
  const { position, people } = group;
  const headingId = useId();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);

  const key = positionKey(position);
  const name = position ?? "No position";
  const match = matchKpi(kpiTemplates, position);
  const kpiOptions = templateOptions(matchesOf(match));
  // With one published template the server takes it, so the card shows it.
  const kpiId = match.kind === "matched" ? match.template.templateId : (choices.kpiPositionChoices[key] ?? null);
  const behavioralId = choices.behavioralPositionChoices[key] ?? null;
  const canCustomize = usesGoals && match.kind === "choose";
  const customized = canCustomize ? customizedCount(people, choices.kpiChoices, choices.kpiPositionChoices[key]) : 0;

  function choosePersonal(employeeId: string, templateId: string) {
    const others = Object.fromEntries(Object.entries(choices.kpiChoices).filter(([id]) => id !== employeeId));
    onChange({
      ...choices,
      kpiChoices: templateId === FOLLOW_POSITION ? others : { ...others, [employeeId]: templateId },
    });
  }

  return (
    <div role="group" aria-labelledby={headingId} className="@container grid min-w-0 gap-3 rounded-pms-card border border-border bg-muted/40 p-4">
      <div className="grid min-w-0 gap-1">
        <h3 id={headingId} className="text-pms-body font-semibold wrap-break-word">
          {name}
        </h3>
        <p className="text-pms-label text-muted-foreground">{reviewees(people.length)} assigned to this position</p>
      </div>

      <div className="grid min-w-0 gap-4 border-t border-border pt-3 @4xl:grid-cols-2">
        {usesGoals && (
          <div className="grid min-w-0 content-start gap-1">
            <TemplateSlot
              label="Goals Performance Template"
              options={kpiOptions}
              value={kpiId}
              previewHref={kpiId ? `/reviews/templates/kpi-goal-template/${kpiId}` : null}
              previewWords={`for ${name}, Goals Performance`}
              isFixed={match.kind !== "choose"}
              onChange={(templateId) =>
                onChange({ ...choices, kpiPositionChoices: { ...choices.kpiPositionChoices, [key]: templateId } })
              }
            />
            {match.kind === "none" && <p className="text-pms-label text-muted-foreground">{noMatchWords(position)}</p>}
          </div>
        )}
        {usesBehavioral && (
          <div className="grid min-w-0 content-start gap-1">
            <TemplateSlot
              label="Behavioral Performance Template"
              options={templateOptions(behavioralTemplates)}
              value={behavioralId}
              previewHref={behavioralId ? `/reviews/templates/behavioral-assessment-template/${behavioralId}` : null}
              previewWords={`for ${name}, Behavioral Performance`}
              isFixed={behavioralTemplates.length === 0}
              onChange={(templateId) =>
                onChange({
                  ...choices,
                  behavioralPositionChoices: { ...choices.behavioralPositionChoices, [key]: templateId },
                })
              }
            />
          </div>
        )}
      </div>

      {canCustomize && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
          <Button
            type="button"
            variant="link"
            className={`${ACTION_CLASS} px-0`}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            onClick={() => setIsOpen(!isOpen)}
          >
            <SlidersHorizontalIcon aria-hidden="true" />
            Customize individual assignments
          </Button>
          {customized > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-pms-label text-muted-foreground">
              <span>{reviewees(customized)} customized</span>
              <Button type="button" variant="link" className={`${ACTION_CLASS} px-0`} onClick={() => setIsOpen(true)}>
                View overrides
                <ArrowRightIcon aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      )}

      {canCustomize && isOpen && (
        <div id={panelId} className="grid min-w-0 gap-3 md:grid-cols-2">
          {people.map((person) => (
            <FormSelect
              key={person.employeeId}
              label={`KPI goal template for ${person.name}`}
              className={WRAP_CLASS}
              value={choices.kpiChoices[person.employeeId] ?? FOLLOW_POSITION}
              options={[{ value: FOLLOW_POSITION, label: "Use the position's template" }, ...kpiOptions]}
              onChange={(templateId) => choosePersonal(person.employeeId, templateId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
