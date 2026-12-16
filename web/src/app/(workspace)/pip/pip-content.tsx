import { idSchema } from "@pms/shared-types";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { PIP_PAGE } from "@/constants/listing-pages";
import { getCurrentUser } from "@/features/auth/services/current-user";
import { buttonVariants } from "@/components/ui/button";
import { PipNotice } from "@/features/pip/components/pip-notice";
import { PlanList } from "@/features/pip/components/plan-list";
import { StaffPlanList } from "@/features/pip/components/staff-plan-list";
import { getPlans, getScopedEmployees } from "@/features/pip/services/pip-reader";

import { planHref } from "@/features/pip/services/planning-links";

interface PipContentProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function PipContent({ searchParams }: PipContentProps = {}) {
  const legacy = (await searchParams)?.plan;
  if (legacy !== undefined) {
    const selected = idSchema.safeParse(legacy);
    if (!selected.success) notFound();
    redirect(planHref(selected.data));
  }
  const [user, plans] = await Promise.all([getCurrentUser(), getPlans()]);
  const { title, description } = PIP_PAGE;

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
  return (
    <ListingPageTemplate title={title} description={description} actions={canEnroll
      ? <Link href="/pip/enroll" prefetch={false} className={buttonVariants({ className: "min-h-pms-touch" })}>
          <PlusIcon aria-hidden="true" /> Manual Enrollment
        </Link>
      : undefined}>
      <StaffPlanList plans={plans.data} names={names} />
    </ListingPageTemplate>
  );
}
