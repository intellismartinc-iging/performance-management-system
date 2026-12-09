import type { ReactNode } from "react";

/** The box of the page of one plan. The page and its loading state stand in the same one. */
export const PLAN_PAGE_CLASS = "grid w-full min-w-0 gap-4 px-pms-gutter py-6";

export function PlanPageFrame({ children }: { children: ReactNode }) {
  return <div className={PLAN_PAGE_CLASS}>{children}</div>;
}
