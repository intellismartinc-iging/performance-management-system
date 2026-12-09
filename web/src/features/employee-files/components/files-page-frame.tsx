import type { ReactNode } from "react";

/** The box of an employee's file and of its forms. The pages and their loading states stand in the same one. */
export const FILES_PAGE_CLASS = "grid w-full min-w-0 gap-4 px-pms-gutter py-6";

export function FilesPageFrame({ children }: { children: ReactNode }) {
  return <div className={FILES_PAGE_CLASS}>{children}</div>;
}
