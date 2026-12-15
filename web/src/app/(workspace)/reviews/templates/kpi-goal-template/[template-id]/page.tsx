import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GoalTemplateDetailsView } from "@/features/review-templates/components/goal-template-details-view";
import { KpiEditorSkeleton } from "@/features/review-templates/components/kpi-editor-skeleton";
import { GoalTemplateNotice } from "@/features/review-templates/components/goal-template-notice";
import { parseTemplateVersion } from "@/features/review-templates/services/template-version";
import {
  getGoalTemplate,
  getGoalTemplatePositions,
  getGoalTemplateVersions,
} from "@/features/review-templates/services/goal-template-reader";
import { toPositionOptions } from "@/features/review-templates/services/goal-template-format";

export const metadata: Metadata = { title: "KPI Goal Template Details" };

interface KpiGoalTemplatePageProps {
  params: Promise<{ "template-id": string }>;
  searchParams: Promise<{ version?: string | string[] }>;
}

async function KpiGoalTemplateRecord({ params, searchParams }: KpiGoalTemplatePageProps) {
  const { "template-id": templateId } = await params;
  const shownVersion = parseTemplateVersion((await searchParams).version);
  const [result, positions, history] = await Promise.all([
    getGoalTemplate(templateId, shownVersion),
    getGoalTemplatePositions(),
    getGoalTemplateVersions(templateId),
  ]);
  if (result.kind === "not_found") notFound();
  if (result.kind !== "ok") return <GoalTemplateNotice kind={result.kind} />;

  // The position list only names the position. Without it the page still shows the template.
  return (
    <GoalTemplateDetailsView
      key={templateId}
      detail={result.data}
      shownVersion={shownVersion}
      versions={history.kind === "ok" ? history.data : undefined}
      positions={toPositionOptions(
        positions.kind === "ok" ? positions.data : [],
        result.data.template.position,
      )}
    />
  );
}

export default function KpiGoalTemplateRecordPage(props: KpiGoalTemplatePageProps) {
  return (
    <Suspense fallback={<KpiEditorSkeleton />}>
      <KpiGoalTemplateRecord {...props} />
    </Suspense>
  );
}
