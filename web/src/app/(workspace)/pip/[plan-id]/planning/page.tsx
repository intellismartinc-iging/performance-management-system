import type { Metadata } from "next";
import { Suspense } from "react";

import { PlanningSkeleton } from "@/features/pip/components/pip-form-skeleton";
import { PlanningPageContent } from "@/features/pip/components/planning-page-content";

export const metadata: Metadata = { title: "PIP Planning" };

async function PlanningRoute({ params }: { params: Promise<{ "plan-id": string }> }) {
  return <PlanningPageContent planId={(await params)["plan-id"]} mode="planning" />;
}

export default function PlanningPage({ params }: { params: Promise<{ "plan-id": string }> }) {
  return <Suspense fallback={<PlanningSkeleton />}><PlanningRoute params={params} /></Suspense>;
}
