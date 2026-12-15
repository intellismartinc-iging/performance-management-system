import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BehavioralTemplateDetailsSkeleton } from "@/features/review-templates/components/behavioral-template-details-skeleton";
import { BehavioralTemplateDetailsView } from "@/features/review-templates/components/behavioral-template-details-view";
import { GoalTemplateNotice } from "@/features/review-templates/components/goal-template-notice";
import { parseTemplateVersion } from "@/features/review-templates/services/template-version";
import { getBehavioralTemplate, getBehavioralTemplateVersions } from "@/features/review-templates/services/behavioral-template-reader";

export const metadata: Metadata = { title: "Behavioral Assessment Template Details" };

interface BehavioralTemplatePageProps {
  params: Promise<{ "template-id": string }>;
  searchParams: Promise<{ version?: string | string[] }>;
}

async function BehavioralTemplateRecord({ params, searchParams }: BehavioralTemplatePageProps) {
  const { "template-id": templateId } = await params;
  const shownVersion = parseTemplateVersion((await searchParams).version);
  const [result, history] = await Promise.all([
    getBehavioralTemplate(templateId, shownVersion),
    getBehavioralTemplateVersions(templateId),
  ]);

  if (result.kind === "not_found") notFound();
  if (result.kind !== "ok") {
    return <GoalTemplateNotice kind={result.kind} subject="behavioral assessment templates" />;
  }

  return (
    <BehavioralTemplateDetailsView
      key={templateId}
      tree={result.data}
      shownVersion={shownVersion}
      versions={history.kind === "ok" ? history.data : undefined}
    />
  );
}

export default function BehavioralTemplatePage(props: BehavioralTemplatePageProps) {
  return (
    <Suspense fallback={<BehavioralTemplateDetailsSkeleton />}>
      <BehavioralTemplateRecord {...props} />
    </Suspense>
  );
}
