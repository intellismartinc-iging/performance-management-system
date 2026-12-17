import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { EvaluationComponentCards } from "@/features/review-cycles/components/evaluation-component-cards";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import type { CycleDraft } from "@/features/review-cycles/services/cycle-draft";
import { positionKey, positionsOf } from "@/features/review-cycles/services/position-assignments";
import { templatesOfPosition } from "@/features/review-cycles/services/position-summary";

interface ReviewSetupCardProps {
  draft: CycleDraft;
  options: ReviewCycleOptionsDto;
  reviewees: ReviewCycleOptionsDto["employees"];
}

const reviewees = (count: number) => (count === 1 ? "1 reviewee" : `${count} reviewees`);

/** Card 3 of the review step: what step 3 set, with nothing to change. */
export function ReviewSetupCard({ draft, options, reviewees: selected }: ReviewSetupCardProps) {
  const { usesGoals, usesBehavioral } = draft;
  const positions = usesGoals || usesBehavioral ? positionsOf(selected) : [];
  return (
    <WizardSection number={3} title="Evaluation Setup" note="Score weighting model and role-based template mappings">
      <hr className="border-border" />
      <EvaluationComponentCards values={draft} isReadOnly />
      <WizardSection number={3} title="Position Template Assignments" note="Set default templates for each position.">
        {positions.length === 0 && <p className="text-pms-body text-muted-foreground">No position to show.</p>}
        {positions.map((group) => {
          const name = group.position ?? "No position";
          const { goals, behavioral, customized } = templatesOfPosition({
            group,
            kpiTemplates: options.kpiTemplates,
            behavioralTemplates: options.behavioralTemplates,
            choices: draft,
            usesGoals,
            usesBehavioral,
          });
          return (
            <div
              key={positionKey(group.position)}
              role="group"
              aria-label={name}
              className="grid min-w-0 gap-3 rounded-pms-card border border-border bg-muted/40 p-4"
            >
              <div className="grid min-w-0 gap-1">
                <h4 className="text-pms-body font-semibold wrap-break-word">{name}</h4>
                <p className="text-pms-label text-muted-foreground">{reviewees(group.people.length)} assigned to this position</p>
              </div>
              <DefinitionGrid
                items={[
                  ...(goals === null ? [] : [{ label: "Goals Performance Template", value: goals }]),
                  ...(behavioral === null ? [] : [{ label: "Behavioral Performance Template", value: behavioral }]),
                ]}
              />
              {customized > 0 && <p className="text-pms-label text-muted-foreground">{reviewees(customized)} customized</p>}
            </div>
          );
        })}
      </WizardSection>
    </WizardSection>
  );
}
