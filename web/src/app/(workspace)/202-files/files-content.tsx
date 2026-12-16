import { nteNoticeForSubjectSchema, type NteNoticeForSubjectDto } from "@pms/shared-types";

import { getCurrentUser } from "@/features/auth/services/current-user";
import { NoticeTable } from "@/features/employee-files/components/file-tables";
import { FilesNotice } from "@/features/employee-files/components/files-notice";
import { FilesMasterlist } from "@/features/employee-files/components/files-masterlist";
import { NoticeDialog } from "@/features/employee-files/components/notice-dialog";
import { recordNoticeRead, respondToNotice } from "@/features/employee-files/services/file-actions";
import { getFileEmployees, getJournalEntries, getNotice, getNotices, getOwnEmployeeId } from "@/features/employee-files/services/file-reader";
import { masterlistRows } from "@/features/employee-files/services/masterlist";

export interface FilesContentProps {
  searchParams: Promise<{ notice?: string | string[] }>;
}

export async function FilesContent({ searchParams }: FilesContentProps) {
  const [user, { notice }] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) return <FilesNotice kind="signed_out" />;
  if (user.role === "ADMIN") return masterlist();
  if (user.role === "USER") return myNotices(notice);
  const [personal, team] = await Promise.all([myNotices(notice), masterlist()]);
  return <>{personal}{team}</>;
}

async function myNotices(id: string | string[] | undefined) {
  const own = await getOwnEmployeeId();
  if (own.kind !== "ok") return <FilesNotice kind={own.kind} />;
  if (!own.data) return myNoticesSection([]);
  const employeeId = own.data;
  const notices = await getNotices(employeeId);
  if (notices.kind !== "ok") return <FilesNotice kind={notices.kind} />;
  const rows = notices.data.filter((notice) => notice.employeeId === employeeId);
  const selected = rows.find((row) => row.noticeId === id);
  const result = selected ? await getNotice(selected.noticeId) : null;
  const notice = result?.kind === "ok" && result.data.employeeId === selected?.employeeId ? result.data : null;
  return (
    <>
      {myNoticesSection(rows)}
      {result && result.kind !== "ok" && <FilesNotice kind={result.kind} />}
      {notice && (
        <NoticeDialog
          key={notice.noticeId}
          notice={nteNoticeForSubjectSchema.parse(notice)}
          subjectActions={{
            onRead: recordNoticeRead.bind(null, notice.noticeId),
            onRespond: respondToNotice.bind(null, notice.noticeId),
          }}
        />
      )}
    </>
  );
}

function myNoticesSection(rows: readonly NteNoticeForSubjectDto[]) {
  return (
    <section className="grid min-w-0 gap-4" aria-labelledby="my-notices">
      <h2 id="my-notices" className="text-pms-section-title">My Notices</h2>
      <NoticeTable caption="My notices to explain" rows={rows} />
    </section>
  );
}

async function masterlist() {
  const [employees, entries, notices] = await Promise.all([getFileEmployees(), getJournalEntries(), getNotices()]);
  if (employees.kind !== "ok") return <FilesNotice kind={employees.kind} />;
  if (entries.kind !== "ok") return <FilesNotice kind={entries.kind} />;
  if (notices.kind !== "ok") return <FilesNotice kind={notices.kind} />;
  return <FilesMasterlist rows={masterlistRows(employees.data, entries.data, notices.data)} />;
}
