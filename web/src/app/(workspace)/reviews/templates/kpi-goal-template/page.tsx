import type { Metadata } from "next";
import { Suspense } from "react";

import { HeaderActionSkeleton } from "@/components/molecules/header-action-skeleton";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { KPI_TEMPLATES_PAGE } from "@/constants/listing-pages";
import { GoalTemplateCreateAction } from "@/features/review-templates/components/goal-template-create-action";
import { GoalTemplateList } from "@/features/review-templates/components/goal-template-list";
import { GoalTemplateListSkeleton } from "@/features/review-templates/components/template-list-skeletons";
import { GoalTemplateListing } from "@/features/review-templates/components/goal-template-listing";
import { GoalTemplateNotice } from "@/features/review-templates/components/goal-template-notice";
import { GoalTemplateSavedNotice } from "@/features/review-templates/components/goal-template-saved-notice";
import { getGoalTemplates } from "@/features/review-templates/services/goal-template-reader";
import {
  TEMPLATE_PAGE_SIZES,
  parseGoalTemplateParams,
  selectGoalTemplates,
} from "@/features/review-templates/services/goal-template-selection";
import { getPageSize } from "@/services/page-size-preference";

export const metadata: Metadata = { title: KPI_TEMPLATES_PAGE.title };

interface KpiGoalTemplatePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function KpiGoalTemplates({ searchParams }: KpiGoalTemplatePageProps) {
  const [result, rawParams, pageSize] = await Promise.all([
    getGoalTemplates(),
    searchParams,
    getPageSize(TEMPLATE_PAGE_SIZES, TEMPLATE_PAGE_SIZES[0]),
  ]);

  if (result.kind !== "ok") {
    return (
      <GoalTemplateNotice
        kind={result.kind === "not_found" ? "unavailable" : result.kind}
      />
    );
  }
  const notice = <GoalTemplateSavedNotice saved={rawParams.saved} />;
  // No templates at all: show the empty state, not an empty filtered table.
  if (result.data.length === 0) {
    return (
      <div className="grid min-w-0 gap-4">
        {notice}
        <GoalTemplateList templates={[]} />
      </div>
    );
  }

  // The rows per page is the choice of the person, kept in a cookie.
  const params = { ...parseGoalTemplateParams(rawParams), pageSize };
  const selection = selectGoalTemplates(result.data, params);
  return (
    <div className="grid min-w-0 gap-4">
      {notice}
      <GoalTemplateListing
        rows={selection.rows}
        total={selection.total}
        page={selection.page}
        params={params}
      />
    </div>
  );
}

export default function KpiGoalTemplatePage({
  searchParams,
}: KpiGoalTemplatePageProps) {
  return (
    <ListingPageTemplate
      title={KPI_TEMPLATES_PAGE.title}
      description={KPI_TEMPLATES_PAGE.description}
      actions={
        <Suspense fallback={<HeaderActionSkeleton roles={["hr"]} width="w-40" />}>
          <GoalTemplateCreateAction />
        </Suspense>
      }
    >
      <Suspense fallback={<GoalTemplateListSkeleton />}>
        <KpiGoalTemplates searchParams={searchParams} />
      </Suspense>
    </ListingPageTemplate>
  );
}
