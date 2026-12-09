import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getCurrentUser } from "@/features/auth/services/current-user";
import { EnrollPlanForm } from "@/features/pip/components/enroll-plan-form";
import { PipFormPage } from "@/features/pip/components/pip-form-page";
import { EnrollSkeleton } from "@/features/pip/components/pip-form-skeleton";
import { PipNotice } from "@/features/pip/components/pip-notice";
import { getScopedEmployees } from "@/features/pip/services/pip-reader";

export async function EnrollmentContent() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN" && user?.role !== "MANAGER") notFound();
  const employees = await getScopedEmployees();
  if (employees.kind !== "ok") return (
    <PipFormPage title="Manual PIP Enrollment" backHref="/pip" backLabel="Back to PIP">
      <PipNotice kind={employees.kind} />
    </PipFormPage>
  );
  const eligible = employees.data.filter((person) => person.status === "active" && person.code !== user.employeeCode);
  return <EnrollPlanForm employees={eligible.map((person) => ({ employeeId: person.employeeId, name: `${person.firstName} ${person.lastName}` }))} />;
}

export default function EnrollPage() {
  return <Suspense fallback={<EnrollSkeleton />}><EnrollmentContent /></Suspense>;
}
