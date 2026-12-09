import type { NteEmployeeSummaryDto } from "@pms/shared-types";

export const nameOf = (person: Pick<NteEmployeeSummaryDto, "firstName" | "lastName">) => `${person.firstName} ${person.lastName}`;

export const employeeHref = (employeeId: string) => `/202-files/employees/${employeeId}`;

export const EMPLOYEE_FILE_TITLE = "Employee 202 Files";
/** The heading of the page of a notice: its loading state shows the same one. */
export const NOTICE_PAGE_TITLE = "Notice to Explain";
