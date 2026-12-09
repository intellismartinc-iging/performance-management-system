/**
 * The boxes of the record form page, shared with its loading state so that the two never drift apart.
 * They live outside the client file of the form: a server component cannot read a value from one.
 */
export const RECORD_FORM_CLASS = "grid min-w-0 gap-4";
export const RECORD_CARD_CLASS = "grid min-w-0 gap-4 rounded-pms-card border border-border bg-card p-4";
export const RECORD_FIELDS_CLASS = "grid min-w-0 items-start gap-4 md:grid-cols-2";
