import type { ReactNode } from "react";

/** The box of a page that stands in no template, such as a record or a detail. A page and its loading state stand in the same one. */
export const PAGE_FRAME_CLASS = "fade-reveal grid w-full min-w-0 gap-4 px-pms-gutter py-6";

export function PageFrame({ children }: { children: ReactNode }) {
  return <div className={PAGE_FRAME_CLASS}>{children}</div>;
}
