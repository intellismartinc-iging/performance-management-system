import { BackLinkPlaceholder } from "@/components/molecules/back-link";
import { FieldSkeleton, type FieldSkeletonSpec } from "@/components/molecules/field-skeleton";
import { PageHeader } from "@/components/molecules/page-header";
import { SkeletonRegion } from "@/components/molecules/skeleton-region";
import { Skeleton } from "@/components/ui/skeleton";
import { FILES_BACK_LABEL } from "@/features/employee-files/components/files-page-frame";
import { JOURNAL_FIELDS, NOTICE_FIELDS } from "@/features/employee-files/components/record-form-fields";
import { RECORD_CARD_CLASS, RECORD_FIELDS_CLASS, RECORD_FORM_CLASS } from "@/features/employee-files/components/record-form-classes";

interface RecordFormSkeletonProps {
  title: string;
  description: string;
  /** The width of the save button, from its words (measured at 1440 px). */
  actionWidth: string;
  fields: readonly FieldSkeletonSpec[];
}

/** The loading state of `RecordFormShell`: the same boxes, the real words, and a block for each control. */
function RecordFormSkeleton({ title, description, actionWidth, fields }: RecordFormSkeletonProps) {
  return (
    <SkeletonRegion label="Loading the form" className={RECORD_FORM_CLASS}>
      <BackLinkPlaceholder label={FILES_BACK_LABEL} />
      <PageHeader
        title={title}
        description={description}
        actions={<Skeleton aria-hidden="true" data-slot="skeleton-action" className={`h-pms-touch rounded-pms-control ${actionWidth}`} />}
      />
      <section aria-label="General Information" className={RECORD_CARD_CLASS}>
        <h2 className="text-pms-card-title">General Information</h2>
        <div className={RECORD_FIELDS_CLASS}>
          {fields.map((field) => (
            <div key={field.label} className={field.wide ? "md:col-span-2" : undefined}>
              <FieldSkeleton field={field} />
            </div>
          ))}
        </div>
      </section>
    </SkeletonRegion>
  );
}

export function JournalFormSkeleton() {
  return <RecordFormSkeleton title="New Journal Entry" description="Record a performance observation." actionWidth="w-23.5" fields={JOURNAL_FIELDS} />;
}

export function NoticeFormSkeleton({ isEdit = false }: { isEdit?: boolean }) {
  return (
    <RecordFormSkeleton
      title={isEdit ? "Edit Notice to Explain" : "New Notice to Explain"}
      description="Record a confidential performance log."
      actionWidth={isEdit ? "w-29.5" : "w-43"}
      fields={NOTICE_FIELDS}
    />
  );
}
