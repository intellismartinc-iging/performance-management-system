import type { NteNoticeForSubjectDto } from "@pms/shared-types";
import Link from "next/link";

import { StatusBadge } from "@/components/atoms/status-badge";
import { DataTable } from "@/components/organisms/data-table";
import { NTE_STATUS_LABELS, NTE_STATUS_TONES } from "@/constants/domain-labels";
import { formatDay } from "@/features/employee-files/services/file-days";

const LINK = "text-primary underline-offset-4 hover:underline focus-visible:underline";

/** Notices that the viewer can open and answer. */
export function NoticeTable({ caption, rows }: { caption: string; rows: readonly NteNoticeForSubjectDto[] }) {
  return (
    <DataTable
      caption={caption}
      rows={rows}
      getRowId={(row) => row.noticeId}
      emptyMessage="No notices to explain."
      columns={[
        {
          id: "subject",
          heading: "Subject",
          renderCell: (row) => (
            <Link className={LINK} href={`?notice=${row.noticeId}`} scroll={false}>
              {row.subject}
            </Link>
          ),
        },
        { id: "category", heading: "Category", renderCell: (row) => row.category },
        { id: "status", heading: "Status", renderCell: (row) => <StatusBadge label={NTE_STATUS_LABELS[row.status]} tone={NTE_STATUS_TONES[row.status]} /> },
        { id: "deadline", heading: "Explanation Deadline", renderCell: (row) => formatDay(row.explanationDeadline) },
      ]}
    />
  );
}
