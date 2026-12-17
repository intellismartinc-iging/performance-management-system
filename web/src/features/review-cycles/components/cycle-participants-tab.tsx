"use client";

import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";

import { FilteredTable } from "@/components/organisms/filtered-table";
import { peopleFilters } from "@/features/review-cycles/services/people-filters";
import { evaluatorCountOf } from "@/features/review-cycles/services/stage-status";

interface CycleParticipantsTabProps {
  participants: readonly ReviewCycleParticipantDto[];
  /** The templates that the cycle froze for each participant. */
  templates: ReviewCycleDetailDto["participants"];
  /** The names of the templates by id, or null when they could not be read. */
  templateNames: Readonly<Record<string, string>> | null;
  /** What the list keeps its state under: one cycle. */
  listKey?: string;
}

/** The people who are reviewed, what each is reviewed with, and how many people assess them. */
export function CycleParticipantsTab({ participants, templates, templateNames, listKey }: CycleParticipantsTabProps) {
  const chosen = new Map(templates.map((template) => [template.participantId, template]));

  function nameOf(templateId: string | null | undefined): string {
    if (!templateId) return "Not set";
    return templateNames ? (templateNames[templateId] ?? "Not set") : "Could not be loaded";
  }

  return (
    <FilteredTable
      caption="Reviewees of the cycle"
      listKey={listKey}
      density="compact"
      rows={participants}
      getRowId={(person) => person.participantId}
      searchText={(person) => person.name}
      emptyMessage="This cycle has no reviewees."
      noMatchMessage="No reviewees match these filters."
      filters={peopleFilters(participants, (person) => person)}
      columns={[
        { id: "name", heading: "Reviewee", renderCell: (person) => <span className="font-semibold">{person.name}</span> },
        { id: "department", heading: "Department", renderCell: (person) => person.department ?? "Not set" },
        { id: "position", heading: "Position", renderCell: (person) => person.position ?? "No position" },
        { id: "kpi", heading: "KPI Goal Template", renderCell: (person) => nameOf(chosen.get(person.participantId)?.kpiTemplateId) },
        {
          id: "behavioral",
          heading: "Behavioral Template",
          renderCell: (person) => nameOf(chosen.get(person.participantId)?.behavioralTemplateId),
        },
        { id: "evaluators", heading: "Evaluators", renderCell: (person) => evaluatorCountOf(person.assignments) || "Not assigned yet" },
      ]}
    />
  );
}
