import type { ReviewCycleOptionsDto } from "@pms/shared-types";

import { DefinitionGrid } from "@/components/molecules/definition-grid";
import { REVIEW_TYPE_LABELS } from "@/constants/domain-labels";
import { ParticipantSelection } from "@/features/review-cycles/components/participant-selection";
import { WizardSection } from "@/features/review-cycles/components/wizard-section";
import type { CycleDraft } from "@/features/review-cycles/services/cycle-draft";
import { formatPeriod, formatWorkspaceDate } from "@/utils/workspace-date";

const counted = (count: number, noun: string) => (count === 1 ? `1 ${noun}` : `${count} ${noun}s`);

/** The period in words, once HR has typed both days. */
function periodOf({ evaluationStart, evaluationEnd }: CycleDraft) {
  return evaluationStart && evaluationEnd ? formatPeriod(evaluationStart, evaluationEnd) : "Not set";
}

/** Card 1 of the review step: the settings of step 1. */
export function ReviewDetailsCard({ draft }: { draft: CycleDraft }) {
  const day = (value: string) => formatWorkspaceDate(value || null);
  return (
    <WizardSection number={1} title="Cycle Details" note="General settings, time frames, and high-level evaluation description">
      <hr className="border-border" />
      {/* Image 12: the labels of this card are in capitals. */}
      <div className="min-w-0 [&_dt]:uppercase">
        <DefinitionGrid
          columns={3}
          items={[
            { label: "Cycle Name", value: draft.name.trim() || "Not set" },
            { label: "Review Type", value: REVIEW_TYPE_LABELS[draft.reviewType] },
            { label: "Assessment Kickoff", value: day(draft.assessmentStart) },
            { label: "Description", value: draft.description.trim() || "Not set" },
            { label: "Evaluation Period", value: periodOf(draft) },
          ]}
        />
      </div>
    </WizardSection>
  );
}

/** Card 2: the table of step 2 with the selected reviewees only. */
export function ReviewRevieweesCard({ reviewees }: { reviewees: ReviewCycleOptionsDto["employees"] }) {
  const departments = new Set(reviewees.map((person) => person.department)).size;
  return (
    // A page change of the table shows this card from its top, not the top of the step.
    <div data-page-anchor className="min-w-0">
      <WizardSection
        number={2}
        title="Selected Reviewees"
        note={`${counted(reviewees.length, "reviewee")} selected across ${counted(departments, "department")}`}
      >
        <hr className="border-border" />
        <ParticipantSelection employees={reviewees} />
      </WizardSection>
    </div>
  );
}
