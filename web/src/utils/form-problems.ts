import type { FormActionResult } from "@/types/form-action";

/**
 * The problems after the fields `edited` changed: their messages belonged to the old values.
 * A message of the whole form that is listed in `summaries` goes with the last field problem.
 * What else the result holds (the blockers of a PIP action, for example) stays.
 */
export function withoutProblems<Result extends FormActionResult>(
  current: Result,
  edited: readonly string[],
  summaries: readonly string[],
): Result {
  const left = Object.entries(current.fieldErrors).filter(([field]) => !edited.includes(field));
  if (left.length === Object.keys(current.fieldErrors).length) return current;
  const isResolved = left.length === 0 && current.message !== null && summaries.includes(current.message);
  return { ...current, message: isResolved ? null : current.message, fieldErrors: Object.fromEntries(left) };
}

/** The same for a form that keeps its problems as a plain record: the one it has, or this one without the edited fields. */
export function withoutFieldErrors(errors: Record<string, string>, edited: readonly string[]): Record<string, string> {
  const left = Object.entries(errors).filter(([field]) => !edited.includes(field));
  return left.length === Object.keys(errors).length ? errors : Object.fromEntries(left);
}
