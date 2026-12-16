import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import FileLoading from "@/app/(workspace)/202-files/employees/[employee-id]/loading";
import NewJournalLoading from "@/app/(workspace)/202-files/employees/[employee-id]/journal-entries/new/loading";
import EditNoticeLoading from "@/app/(workspace)/202-files/employees/[employee-id]/notices/[notice-id]/edit/loading";
import NewNoticeLoading from "@/app/(workspace)/202-files/employees/[employee-id]/notices/new/loading";
import NoticeLoading from "@/app/(workspace)/202-files/notices/[notice-id]/loading";
import EnrollLoading from "@/app/(workspace)/pip/enroll/loading";
import PlanLoading from "@/app/(workspace)/pip/[plan-id]/loading";
import PlanningLoading from "@/app/(workspace)/pip/[plan-id]/planning/loading";
import AddWeekLoading from "@/app/(workspace)/pip/[plan-id]/weeks/new/loading";
import { FormSelect } from "@/components/molecules/form-select";
import { EmployeeFileSkeleton } from "@/features/employee-files/components/employee-file-skeleton";
import { EmployeeFileSummary } from "@/features/employee-files/components/employee-file-summary";
import { FILES_PAGE_CLASS } from "@/features/employee-files/components/files-page-frame";
import { JournalEntryForm } from "@/features/employee-files/components/journal-entry-form";
import { NoticeDraftForm } from "@/features/employee-files/components/notice-draft-form";
import { NoticeRegister } from "@/features/employee-files/components/notice-register";
import { NoticeSkeleton } from "@/features/employee-files/components/notice-skeleton";
import { JournalFormSkeleton, NoticeFormSkeleton } from "@/features/employee-files/components/record-form-skeleton";
import { RECORD_CARD_CLASS, RECORD_FIELDS_CLASS, RECORD_FORM_CLASS } from "@/features/employee-files/components/record-form-classes";
import { AddWeekPageForm } from "@/features/pip/components/add-week-page-form";
import { EnrollPlanForm } from "@/features/pip/components/enroll-plan-form";
import { AddWeekSkeleton, EnrollSkeleton, PlanningSkeleton } from "@/features/pip/components/pip-form-skeleton";
import { PIP_FORM_BODY_CLASS, PIP_FORM_CARD_CLASS, PIP_FORM_HEAD_CLASS, PIP_FORM_PAGE_CLASS } from "@/features/pip/components/pip-form-page";
import { PlanSkeleton } from "@/features/pip/components/plan-skeleton";
import { PlanPlanningForm } from "@/features/pip/components/plan-planning-form";
import { WorkspaceRoleProvider } from "@/hooks/use-workspace-role";
import type { WorkspaceRole } from "@/types/role";

const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => search.params,
}));
vi.mock("@/features/pip/services/pip-actions", () => ({ enrollPlan: vi.fn(), savePlanning: vi.fn(), planWeek: vi.fn(), getEnrollmentEvaluations: vi.fn(() => new Promise(() => {})) }));

const guid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const asRole = (role: WorkspaceRole, node: ReactNode) => <WorkspaceRoleProvider value={role}>{node}</WorkspaceRoleProvider>;
const labelsOf = (root: HTMLElement) => Array.from(root.querySelectorAll("label")).map((label) => label.textContent?.replace(/\*$/, "").trim());
const headings = (root: HTMLElement) => Array.from(root.querySelectorAll("th")).map((cell) => cell.textContent?.trim());
const realLabels = (node: ReactNode) => {
  const real = render(node);
  const found = labelsOf(real.container);
  real.unmount();
  return found;
};
// A box carries the classes of the real one (the status region adds its own).
const hasClass = (root: HTMLElement, classes: string) =>
  Array.from(root.querySelectorAll("*")).some((element) => classes.split(" ").every((name) => element.classList.contains(name)));

beforeEach(() => {
  search.params = new URLSearchParams();
});

describe("the 202 Files form skeletons", () => {
  it("mirror the journal form: its boxes, its real words, its six fields, and the place of the save", () => {
    const real = realLabels(<JournalEntryForm employeeId={guid(27)} recordedBy="Maria Angeles" cycles={[]} onAdd={vi.fn()} />);

    const { container } = render(<JournalFormSkeleton />);

    expect(labelsOf(container)).toEqual(real);
    expect(screen.getByRole("heading", { level: 1, name: "New Journal Entry" })).toBeTruthy();
    expect(screen.getByText("Record a performance observation.")).toBeTruthy();
    expect(screen.getByText("Back to 202 Files")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "General Information" })).toBeTruthy();
    expect(hasClass(container, RECORD_FORM_CLASS)).toBe(true);
    expect(hasClass(container, RECORD_CARD_CLASS)).toBe(true);
    expect(hasClass(container, RECORD_FIELDS_CLASS)).toBe(true);
    expect(container.querySelector('[data-slot="skeleton-action"]')).not.toBeNull();
    expect(screen.getByText("An entry cannot be edited or deleted after you add it.")).toBeTruthy();
    expect(screen.getByRole("status")).toHaveClass("skeleton-reveal");
  });

  it("mirror the notice form for a new notice and for an edit: the same fields, the title of each", () => {
    const real = realLabels(<NoticeDraftForm employeeId={guid(27)} today="2026-12-05" onSave={vi.fn()} />);

    const created = render(<NoticeFormSkeleton />);
    expect(labelsOf(created.container)).toEqual(real);
    expect(screen.getByRole("heading", { level: 1, name: "New Notice to Explain" })).toBeTruthy();
    created.unmount();

    render(<NoticeFormSkeleton isEdit />);
    expect(screen.getByRole("heading", { level: 1, name: "Edit Notice to Explain" })).toBeTruthy();
  });
});

describe("the employee file skeleton", () => {
  const person = { employeeId: guid(27), code: "EMP-1", firstName: "Maria", lastName: "Santos", department: "Engineering", position: "Manager", managerName: "Iging", status: "active" };

  it("shows the real heading, the summary facts by their real labels, and the tabs", () => {
    const real = render(<EmployeeFileSummary person={person as never} />);
    const factLabels = Array.from(real.container.querySelectorAll("dt")).map((term) => term.textContent);
    real.unmount();

    const { container } = render(asRole("hr", <EmployeeFileSkeleton />));

    expect(screen.getByRole("heading", { level: 1, name: "Employee 202 Files" })).toBeTruthy();
    expect(Array.from(container.querySelectorAll('[data-slot="skeleton-fact"] [data-slot="skeleton-fact-label"]')).map((term) => term.textContent)).toEqual(factLabels);
    expect(Array.from(container.querySelectorAll('[data-slot="skeleton-tab"]')).map((tab) => tab.textContent)).toEqual(["Journal Entries", "NTE Files"]);
    expect(container.querySelector('[data-slot="skeleton-fact"] .size-10, [data-slot="skeleton-fact"] .rounded-full')).not.toBeNull();
  });

  it("holds the place of the add button for HR only", () => {
    expect(render(asRole("hr", <EmployeeFileSkeleton />)).container.querySelectorAll('[data-slot="skeleton-action"]')).toHaveLength(1);
    expect(render(asRole("manager", <EmployeeFileSkeleton />)).container.querySelectorAll('[data-slot="skeleton-action"]')).toHaveLength(0);
  });

  it("follows the tab of the address: entry cards for the journal, a table with the headings of the notices for NTE", () => {
    const journal = render(asRole("hr", <EmployeeFileSkeleton />));
    expect(journal.container.querySelectorAll('[data-slot="skeleton-entry"]').length).toBeGreaterThan(0);
    expect(journal.container.querySelector("table")).toBeNull();
    expect(journal.container.querySelectorAll('[data-slot="skeleton-filter"]')).toHaveLength(1);
    journal.unmount();

    const real = render(<NoticeRegister employeeId={guid(27)} rows={[]} showsDrafts />);
    const noticeHeadings = headings(real.container);
    real.unmount();
    search.params = new URLSearchParams("tab=nte");
    const nte = render(asRole("hr", <EmployeeFileSkeleton />));

    expect(headings(nte.container)).toEqual(noticeHeadings);
    expect(nte.container.querySelectorAll('[data-slot="skeleton-entry"]')).toHaveLength(0);
    expect(nte.container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
  });

  it("stands in the box of the page", () => {
    const { container } = render(asRole("hr", <FileLoading />));

    expect(hasClass(container, FILES_PAGE_CLASS)).toBe(true);
    expect(screen.getByRole("status")).toHaveClass("skeleton-reveal");
  });
});

describe("the notice skeleton", () => {
  it("shows the card of the notice with its real labels, and the box for the explanation of the employee", () => {
    const { container } = render(<NoticeSkeleton />);

    expect(labelsOf(container)).toEqual(["Your explanation"]);
    for (const label of ["Category", "Explanation Deadline", "Incident Date", "Incident Reference", "Issued On", "Closed On"]) expect(screen.getByText(label)).toBeTruthy();
    expect(container.querySelector('[data-slot="skeleton-action"]')).not.toBeNull();
  });
});

describe("the PIP form skeletons", () => {
  const source = { sourceId: guid(261), planId: guid(251), cycleId: guid(141), indicatorId: guid(62), frozenActual: 3, frozenTarget: 2, direction: "lower_is_better", unit: "defect", score: 2, matrixCriteriaJson: null, coveredByWeekId: null, exclusionReason: null, isReferralReviewed: true } as const;

  it("mirror the enrollment: the page, its words, and its four fields", () => {
    const real = realLabels(<EnrollPlanForm employees={[{ employeeId: guid(28), name: "Ben Cruz" }]} />);

    const { container } = render(<EnrollSkeleton />);

    expect(labelsOf(container)).toEqual(real);
    expect(screen.getByRole("heading", { level: 1, name: "Manual PIP Enrollment" })).toBeTruthy();
    expect(screen.getByText("Document the need, then declare a weekly improvement plan.")).toBeTruthy();
    expect(screen.getByText("Back to PIP")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "General Information" })).toBeTruthy();
    expect(screen.getByRole("status")).toHaveClass(...PIP_FORM_PAGE_CLASS.split(" "));
    expect(hasClass(container, PIP_FORM_HEAD_CLASS)).toBe(true);
    expect(hasClass(container, PIP_FORM_BODY_CLASS)).toBe(true);
    expect(hasClass(container, PIP_FORM_CARD_CLASS)).toBe(true);
    expect(container.querySelector('[data-slot="skeleton-action"]')).not.toBeNull();
  });

  it("mirror the weekly section on the planning page and on the add page: the same week fields as the real form", () => {
    const real = realLabels(<AddWeekPageForm employee="Ana Cruz" backHref="/pip" plan={{ planId: guid(251), weeks: [], sources: [source] }} />);
    const week = real.slice(real.indexOf("Section Title"));

    const add = render(<AddWeekSkeleton />);
    expect(labelsOf(add.container)).toEqual(week);
    expect(screen.getByRole("heading", { level: 1, name: "Add Weekly Plan" })).toBeTruthy();
    add.unmount();

    const planning = render(<PlanningSkeleton />);
    expect(labelsOf(planning.container)).toEqual(["Plan Title", "Enrollment Reason", ...week]);
    expect(screen.getByRole("heading", { level: 1, name: "PIP Planning" })).toBeTruthy();
    expect(screen.getByText("Week 1")).toBeTruthy();
    expect(planning.container.querySelector('[data-slot="skeleton-action"]')).not.toBeNull();
  });

  it("have the plan details of the real planning form", () => {
    const real = realLabels(
      <PlanPlanningForm
        employee="Ana Cruz"
        backHref="/pip"
        coverage={<div />}
        plan={{ planId: guid(251), state: "draft", title: null, enrollmentReason: null, weeks: [], sources: [source], linkedEvaluationName: null, linkedEvaluationSnapshotId: null }}
      />,
    );

    expect(real.slice(0, 2)).toEqual(["Plan Title", "Enrollment Reason"]);
  });

  it("mirrors the plan page overview, evidence, and weekly content", () => {
    render(<PlanSkeleton />);

    for (const title of ["Plan Overview", "Source Evaluation Evidence", "Weekly Plan"]) expect(screen.getByText(title)).toBeTruthy();
    expect(screen.queryByText("History")).toBeNull();
    expect(screen.getByRole("status")).toHaveClass("skeleton-reveal");
  });
});

describe("the loading route of each page", () => {
  it.each([
    ["202 Files employee file", FileLoading, "Employee 202 Files"],
    ["new journal entry", NewJournalLoading, "New Journal Entry"],
    ["new notice", NewNoticeLoading, "New Notice to Explain"],
    ["edit notice", EditNoticeLoading, "Edit Notice to Explain"],
    ["notice", NoticeLoading, "Notice to Explain"],
    ["PIP enrollment", EnrollLoading, "Manual PIP Enrollment"],
    ["PIP planning", PlanningLoading, "PIP Planning"],
    ["PIP weekly plan", AddWeekLoading, "Add Weekly Plan"],
    ["PIP plan", PlanLoading, "Improvement Plan"],
  ])("%s shows its real heading and a status region that fades in", (_name, Loading, title) => {
    const { container } = render(asRole("hr", <Loading />));

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeTruthy();
    expect(container.querySelectorAll('[role="status"].skeleton-reveal').length).toBeGreaterThanOrEqual(1);
    // The sentence of a static loading state is gone: only the status region of a skeleton (with its label for screen readers) remains.
    expect(container.querySelector("p[role=status]")).toBeNull();
  });
});

describe("a select that waits for its options", () => {
  it("shows a skeleton line in the description slot, linked to the control, and no sentence", () => {
    const { container } = render(<FormSelect label="Source KPI Evaluation" value={null} options={[]} onChange={vi.fn()} isLoading />);

    const line = container.querySelector('[data-slot="skeleton-description"]');
    expect(line).not.toBeNull();
    expect(screen.getByRole("combobox", { name: "Source KPI Evaluation" })).toHaveAttribute("aria-describedby", expect.stringContaining(line!.id));
    expect(container.textContent).not.toMatch(/Loading/);
  });

  it("the enrollment form no longer says Loading released evaluations in words", async () => {
    const { container } = render(<EnrollPlanForm employees={[{ employeeId: guid(28), name: "Ben Cruz" }]} />);
    const user = (await import("@testing-library/user-event")).default.setup();
    await user.click(screen.getByRole("combobox", { name: /^Employee/ }));
    await user.click(await screen.findByRole("option", { name: "Ben Cruz" }));

    expect(screen.queryByText("Loading released evaluations.")).toBeNull();
    expect(container.querySelector('[data-slot="skeleton-description"]')).not.toBeNull();
  });
});
