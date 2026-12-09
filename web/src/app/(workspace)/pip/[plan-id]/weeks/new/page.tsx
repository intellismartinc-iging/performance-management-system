import type { Metadata } from "next";
import { Suspense } from "react";

import { AddWeekSkeleton } from "@/features/pip/components/pip-form-skeleton";
import { PlanningPageContent } from "@/features/pip/components/planning-page-content";

export const metadata: Metadata = { title: "Add Weekly Section" };

interface AddWeekRouteProps {
  params: Promise<{ "plan-id": string }>;
  searchParams: Promise<{ followUp?: string | string[] }>;
}

async function AddWeekRoute({ params, searchParams }: AddWeekRouteProps) {
  const [route, query] = await Promise.all([params, searchParams]);
  return <PlanningPageContent planId={route["plan-id"]} mode="add-week"
    followUpId={typeof query.followUp === "string" ? query.followUp : undefined} />;
}

export default function AddWeekPage(props: AddWeekRouteProps) {
  return <Suspense fallback={<AddWeekSkeleton />}><AddWeekRoute {...props} /></Suspense>;
}
