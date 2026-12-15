"use client";

import type { ImprovementPlanSummaryForSubjectDto, PipStatus } from "@pms/shared-types";
import Link from "next/link";
import { useState } from "react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { ListingTabs } from "@/components/molecules/listing-tabs";
import { DataTable } from "@/components/organisms/data-table";
import { PIP_ORIGIN_LABELS, PIP_STATUS_LABELS, PIP_STATUS_TONES } from "@/constants/domain-labels";
import { planHref } from "@/features/pip/services/planning-links";
import { titleOf } from "@/features/pip/services/plan-title";
import { formatWorkspaceDate } from "@/utils/workspace-date";

type Plan = ImprovementPlanSummaryForSubjectDto;
type Tab = "open" | "closed";

const LINK = "text-primary underline-offset-4 hover:underline focus-visible:underline";
const OPEN: readonly PipStatus[] = ["awaiting_planning", "draft", "active"];

interface PlanListProps {
  plans: readonly Plan[];
}

/**
 * The plans the caller may read, split into open and closed in the browser: the list is
 * short and unpaged, and the API takes no state filter.
 */
export function PlanList({ plans }: PlanListProps) {
  const [tab, setTab] = useState<Tab>("open");
  const open = plans.filter((plan) => OPEN.includes(plan.state));
  const closed = plans.filter((plan) => !OPEN.includes(plan.state));
  return (
    <div className="grid min-w-0 gap-4">
      <ListingTabs
        label="Improvement plans"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "open", label: "Open", count: open.length },
          { value: "closed", label: "Closed", count: closed.length },
        ]}
      />
      <DataTable
        caption={tab === "open" ? "Open improvement plans" : "Closed improvement plans"}
        rows={tab === "open" ? open : closed}
        getRowId={(plan) => plan.planId}
        emptyMessage={tab === "open" ? "No open plans." : "No closed plans."}
        columns={PLAN_COLUMNS}
      />
    </div>
  );
}

const PLAN_COLUMNS = [
  {
    id: "title",
    heading: "Plan",
    renderCell: (plan: Plan) => (
      <Link className={LINK} href={planHref(plan.planId)}>
        {titleOf(plan)}
      </Link>
    ),
  },
  { id: "origin", heading: "Origin", renderCell: (plan: Plan) => PIP_ORIGIN_LABELS[plan.origin] },
  {
    id: "status",
    heading: "Status",
    renderCell: (plan: Plan) => <StatusBadge label={PIP_STATUS_LABELS[plan.state]} tone={PIP_STATUS_TONES[plan.state]} />,
  },
  { id: "created", heading: "Enrolled On", renderCell: (plan: Plan) => formatWorkspaceDate(plan.createdAt) },
] as const;
