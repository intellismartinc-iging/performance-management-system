import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/current-user";
import { FilesNotice } from "@/features/employee-files/components/files-notice";
import { employeeHref } from "@/features/employee-files/services/employee-names";
import { getNotice, getOwnEmployeeId } from "@/features/employee-files/services/file-reader";

export interface NoticeContentProps {
  params: Promise<{ "notice-id": string }>;
}

export async function NoticeContent({ params }: NoticeContentProps) {
  const { "notice-id": noticeId } = await params;
  const [user, result] = await Promise.all([getCurrentUser(), getNotice(noticeId)]);
  if (result.kind === "not_found") notFound();
  if (result.kind !== "ok") return <FilesNotice kind={result.kind} />;
  if (!user) return <FilesNotice kind="signed_out" />;

  const { employeeId, noticeId: canonicalId } = result.data;
  if (user.role === "USER") redirect(`/202-files?notice=${canonicalId}`);
  if (user.role === "MANAGER") {
    const own = await getOwnEmployeeId();
    if (own.kind !== "ok") return <FilesNotice kind={own.kind} />;
    if (own.data === employeeId) redirect(`/202-files?notice=${canonicalId}`);
  }

  redirect(`${employeeHref(employeeId)}?tab=nte&notice=${canonicalId}`);
}
