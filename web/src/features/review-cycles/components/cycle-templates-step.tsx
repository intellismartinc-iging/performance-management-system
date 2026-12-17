"use client";

import { useState } from "react";
import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { SearchField } from "@/components/molecules/search-field";
import { PositionTemplateCard } from "@/features/review-cycles/components/position-template-card";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import {
  positionKey,
  positionsOf,
  type TemplateChoices,
} from "@/features/review-cycles/services/position-assignments";

interface CycleTemplatesStepProps {
  /** The selected employees, as the options list them. */
  participants: ReviewCycleOptionsDto["employees"];
  kpiTemplates: ReviewCycleOptionsDto["kpiTemplates"];
  behavioralTemplates: ReviewCycleOptionsDto["behavioralTemplates"];
  choices: TemplateChoices;
  onChange: (choices: TemplateChoices) => void;
  /** A component that the cycle leaves out needs no template. Both apply when left out here. */
  usesGoals?: boolean;
  usesBehavioral?: boolean;
}

/** Why there is no position to set, or null when there is one. */
function emptyWords(hasComponent: boolean, positions: number): string | null {
  if (!hasComponent) return "Choose a component first.";
  return positions === 0 ? "Select reviewees first." : null;
}

/** The third card of Evaluation Setup: the templates of each position of the reviewees. */
export function CycleTemplatesStep({
  participants,
  kpiTemplates,
  behavioralTemplates,
  choices,
  onChange,
  usesGoals = true,
  usesBehavioral = true,
}: CycleTemplatesStepProps) {
  const [search, setSearch] = useState("");
  const positions = positionsOf(participants);
  const query = search.trim().toLowerCase();
  const shown = positions.filter(({ position }) => (position ?? "No position").toLowerCase().includes(query));
  const empty = emptyWords(usesGoals || usesBehavioral, positions.length);

  return (
    <WizardSection
      number={3}
      title="Position Template Assignments"
      note="Set default templates for each position. You can customize individual assignments if needed."
      action={
        empty ? undefined : (
          <SearchField
            label="Search positions"
            placeholder="Search position..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        )
      }
    >
      {empty ? (
        <p className="text-pms-body text-muted-foreground">{empty}</p>
      ) : (
        <>
          {usesBehavioral && behavioralTemplates.length === 0 && (
            <p className="text-pms-body text-muted-foreground">No behavioral template is published yet. Publish one first.</p>
          )}
          {shown.length === 0 && <p className="text-pms-body text-muted-foreground">No positions match your search.</p>}
          {shown.map((group) => (
            <PositionTemplateCard
              key={positionKey(group.position)}
              group={group}
              kpiTemplates={kpiTemplates}
              behavioralTemplates={behavioralTemplates}
              choices={choices}
              onChange={onChange}
              usesGoals={usesGoals}
              usesBehavioral={usesBehavioral}
            />
          ))}
        </>
      )}
    </WizardSection>
  );
}
