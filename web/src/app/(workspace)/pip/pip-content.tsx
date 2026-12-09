import { idSchema } from "@pms/shared-types";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { getCurrentUser } from "@/features/auth/services/current-user";
import { buttonVariants } from "@/components/ui/button";
import { PipNotice } from "@/features/pip/components/pip-notice";
import { PlanList } from "@/features/pip/components/plan-list";
import { PlanViewDialog } from "@/features/pip/components/plan-view-dialog";
import { StaffPlanList } from "@/features/pip/components/staff-plan-list";
import { getPlans, getScopedEmployees } from "@/features/pip/services/pip-reader";

import { PlanContent } from "./[plan-id]/plan-content";

interface PipContentProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function PipContent({ searchParams }: PipContentProps = {}) {
  const [user, plans, params] = await Promise.all([getCurrentUser(), getPlans(), searchParams]);
  const title = "Performance Improvement Plan";
  const description = "Weekly improvement goals, progress and assessments.";

  if (plans.kind !== "ok") return (
    <ListingPageTemplate title={title} description={description}><PipNotice kind={plans.kind} /></ListingPageTemplate>
  );

  if (user?.role !== "ADMIN" && user?.role !== "MANAGER") {
    return (
      <ListingPageTemplate title={title} description={description}>
        <section className="grid min-w-0 gap-4" aria-labelledby="my-plans">
          <h2 id="my-plans" className="text-pms-section-title">My Plans</h2>
          <PlanList plans={plans.data} />
        </section>
      </ListingPageTemplate>
    );
  }

  const employees = await getScopedEmployees();
  const people = employees.kind === "ok" ? employees.data : [];
  const nameOf = (person: (typeof people)[number]) => `${person.firstName} ${person.lastName}`;
  const names = new Map(people.map((person) => [person.employeeId, nameOf(person)]));
  const canEnroll = people.some((person) => person.status === "active" && person.code !== user.employeeCode);
  const query = new URLSearchParams();
  for (const [key, values] of Object.entries(params ?? {})) {
    if (key === "plan" || values === undefined) continue;
    for (const value of Array.isArray(values) ? values : [values]) query.append(key, value);
  }
  const listHref = query.size ? "/pip?" + query : "/pip";
  const selected = idSchema.safeParse(params?.plan);

  return (
    <ListingPageTemplate title={title} description={description} actions={canEnroll
      ? <Link href="/pip/enroll" prefetch={false} className={buttonVariants({ className: "min-h-pms-touch" })}>
          <PlusIcon aria-hidden="true" /> Manual Enrollment
        </Link>
      : undefined}>
      <StaffPlanList plans={plans.data} names={names} listHref={listHref} />
      {selected.success
        ? await PlanContent({
            params: Promise.resolve({ "plan-id": selected.data }),
            dialog: { closeHref: listHref, people },
          })
        : params?.plan !== undefined && (
          <PlanViewDialog title="Plan unavailable" closeHref={listHref}>
            <p className="text-pms-body">This plan could not be found.</p>
          </PlanViewDialog>
        )}
    </ListingPageTemplate>
  );
}
