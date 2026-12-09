import { RequiredMark } from "@/components/atoms/required-mark";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

/** What a loading state needs to know about one field of a form: the words are real, the control is a block. */
export interface FieldSkeletonSpec {
  label: string;
  kind: "input" | "select" | "date" | "textarea";
  required?: boolean;
  /** Spans both columns of a two-column card. */
  wide?: boolean;
  /** A line of real words under the control: a hint or a note. */
  note?: string;
}

/** A textarea control is 64 px at 1440 px whatever its `rows` (it grows with its text), measured against the real control. */
const TEXTAREA_CONTROL = "h-16 w-full rounded-lg";

/** One field: its real label and its control as a block of the height of the real control. */
export function FieldSkeleton({ field }: { field: FieldSkeletonSpec }) {
  const control =
    field.kind === "textarea" ? TEXTAREA_CONTROL : "h-pms-touch w-full rounded-pms-control";
  return (
    <Field data-slot="skeleton-field" className="min-w-0">
      {/* gap-0: the required mark sits right after the label, as in FormField. */}
      <FieldLabel className="gap-0 text-pms-label">
        {field.label}
        {field.required && <RequiredMark />}
      </FieldLabel>
      <Skeleton aria-hidden="true" className={control} />
      {field.note && <p className="text-pms-label text-muted-foreground">{field.note}</p>}
    </Field>
  );
}
