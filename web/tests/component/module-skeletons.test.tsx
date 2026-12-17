import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import GoalLoading from "@/app/(workspace)/goals/[accomplishment-id]/loading";
import GoalsLoading from "@/app/(workspace)/goals/loading";
import CycleLoading from "@/app/(workspace)/review-cycles/[cycle-id]/loading";
import EditCycleLoading from "@/app/(workspace)/review-cycles/[cycle-id]/edit/loading";
import CyclesLoading from "@/app/(workspace)/review-cycles/loading";
import NewCycleLoading from "@/app/(workspace)/review-cycles/new/loading";
import ResultLoading from "@/app/(workspace)/reviews/results/[participant-id]/loading";
import ResultsLoading from "@/app/(workspace)/reviews/results/loading";
import BehavioralLoading from "@/app/(workspace)/reviews/templates/behavioral-assessment-template/loading";
import KpiLoading from "@/app/(workspace)/reviews/templates/kpi-goal-template/loading";
import { CycleDetailsForm } from "@/features/review-cycles/components/cycle-details-form";
import { CycleOverview } from "@/features/review-cycles/components/cycle-overview";
import { AccomplishmentsTable } from "@/features/position-goals/components/accomplishments-table";
import { GoalRecordSkeleton, GoalsSkeleton } from "@/features/position-goals/components/goals-skeleton";
import { CycleDetailsSkeleton, CycleRegisterSkeleton, CycleWizardSkeleton, ResultHeaderSkeleton, ResultSkeleton, ResultsSkeleton } from "@/features/review-cycles/components/cycle-skeletons";
import { ResultsTable } from "@/features/review-cycles/components/results-table";
import { ReviewCyclesTable } from "@/features/review-cycles/components/review-cycles-table";
import { BehavioralTemplateList } from "@/features/review-templates/components/behavioral-template-list";
import { GoalTemplateList } from "@/features/review-templates/components/goal-template-list";
import { BehavioralTemplateListSkeleton, GoalTemplateListSkeleton } from "@/features/review-templates/components/template-list-skeletons";
import { InlineSkeleton } from "@/components/molecules/inline-skeleton";
import { WorkspaceRoleProvider } from "@/hooks/use-workspace-role";
import type { WorkspaceRole } from "@/types/role";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("next/image", () => ({ default: () => null }));

const asRole = (role: WorkspaceRole, node: ReactNode) => <WorkspaceRoleProvider value={role}>{node}</WorkspaceRoleProvider>;
const headings = (root: HTMLElement) => Array.from(root.querySelectorAll("th")).map((cell) => cell.textContent?.trim());
const realHeadings = (node: ReactNode) => {
  const real = render(node);
  const found = headings(real.container);
  real.unmount();
  return found;
};
const filterWords = (root: HTMLElement) => Array.from(root.querySelectorAll('[data-slot="skeleton-filter"]')).map((box) => box.textContent);
const termsOf = (root: HTMLElement) => Array.from(root.querySelectorAll("dt")).map((term) => term.textContent);
const descriptionsOf = (root: HTMLElement) => Array.from(root.querySelectorAll("[data-slot=field-description]")).map((p) => p.textContent);
const tabWords = (root: HTMLElement) => Array.from(root.querySelectorAll('[data-slot="skeleton-tab"]')).map((tab) => tab.textContent);

describe("the Goals skeletons", () => {
  it("show HR the list of all employees, with the headings of the real table and its two filters", () => {
    const real = realHeadings(<AccomplishmentsTable caption="All employees" rows={[]} emptyMessage="" namesEmployees />);

    const { container } = render(asRole("hr", <GoalsSkeleton />));

    expect(headings(container)).toEqual(real);
    expect(screen.getByText("All employees").tagName).toBe("H2");
    expect(filterWords(container)).toEqual(["All cycles", "All Statuses"]);
    expect(screen.queryByText("Your reports")).toBeNull();
  });

  it("show a manager their own reports, then the team", () => {
    const own = realHeadings(<AccomplishmentsTable caption="Your reports" rows={[]} emptyMessage="" namesEmployees={false} />);

    const { container } = render(asRole("manager", <GoalsSkeleton />));

    expect(screen.getByText("Your reports").tagName).toBe("H2");
    expect(screen.getByText("Your team").tagName).toBe("H2");
    expect(headings(container).slice(0, own.length)).toEqual(own);
  });

  it("show an employee the record of their report, with the choice of cycle and the buttons", () => {
    const { container } = render(asRole("employee", <GoalsSkeleton />));

    expect(screen.getByText("Review Cycle", { selector: "label" })).toBeTruthy();
    for (const label of ["Review Cycle", "Evaluation Period", "Verification Deadline"]) expect(within(container).getAllByText(label).length).toBeGreaterThan(0);
    expect(container.querySelectorAll('[data-slot="skeleton-action"]').length).toBeGreaterThanOrEqual(2);
  });

  it("show another person's report with a way back and no choice of cycle", () => {
    render(<GoalRecordSkeleton />);

    expect(screen.getByText("Back to Goals")).toBeTruthy();
    expect(screen.queryByText("Review Cycle", { selector: "label" })).toBeNull();
  });

  it("have an inline bar for a description, that holds no div", () => {
    const { container } = render(<p><InlineSkeleton className="w-96" /></p>);

    expect(container.querySelector("div")).toBeNull();
  });
});

describe("the Review Cycles skeletons", () => {
  it("show the register: three filters, the seven headings of the real table with their sort, and a pager, with no tabs", () => {
    const real = realHeadings(<ReviewCyclesTable rows={[]} />);

    const { container } = render(<CycleRegisterSkeleton />);

    expect(headings(container)).toEqual(real);
    expect(container.querySelector('[data-slot="skeleton-tabs"], [role="tablist"]')).toBeNull();
    expect(tabWords(container)).toEqual([]);
    expect(filterWords(container)).toEqual(["All Review Types", "All Dates", "All Cycle Status"]);
    expect(container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
  });

  it("show the wizard with its real title, its five steps, and the actions", () => {
    const created = render(<CycleWizardSkeleton />);
    expect(screen.getByRole("heading", { level: 1, name: "Create Review Cycle" })).toBeTruthy();
    for (const step of ["Cycle Details", "Select Reviewees", "Evaluation Setup", "Assessment Workflow", "Review & Launch"]) expect(screen.getAllByText(step).length).toBeGreaterThan(0);
    expect(screen.getByText("Back to Cycles")).toBeTruthy();
    expect(created.container.querySelector('[data-slot="skeleton-action"]')).not.toBeNull();
    created.unmount();

    render(<CycleWizardSkeleton isEdit />);
    expect(screen.getByRole("heading", { level: 1, name: "Edit Review Cycle" })).toBeTruthy();
  });

  it("show the wizard in the three boxes of the page: the header, the step with its card, and the footer", () => {
    const { container } = render(<CycleWizardSkeleton />);

    const header = container.querySelector<HTMLElement>('[data-slot="record-header"]')!;
    expect(within(header).getByText("Back to Cycles")).toBeTruthy();
    expect(within(header).getByText("Assessment Workflow")).toBeTruthy();
    const card = container.querySelector<HTMLElement>('[data-slot="step-card"]')!;
    expect(header.contains(card)).toBe(false);
    expect(within(card).getByText("Step 1 of 5")).toBeTruthy();
    expect(within(card).getByRole("heading", { level: 2, name: "Cycle Details" })).toBeTruthy();
    const footer = container.querySelector<HTMLElement>('[data-slot="wizard-footer"]')!;
    expect(footer.querySelectorAll('[data-slot="skeleton-action"]')).toHaveLength(2);
  });

  it("show the first step of the wizard with the real sections, labels, and descriptions of its form", () => {
    const values = { name: "", reviewType: "standard", evaluationStart: "", evaluationEnd: "", assessmentStart: "", description: "" } as const;
    // The text of a label as it stands, so that a required mark must be on both or on neither.
    const marksOf = (root: HTMLElement) => Array.from(root.querySelectorAll("label"), (label) => label.textContent);
    const real = render(<CycleDetailsForm values={values} onChange={vi.fn()} />);
    const realLabels = marksOf(real.container);
    const realDescriptions = descriptionsOf(real.container);
    const realLegends = Array.from(real.container.querySelectorAll("legend")).map((legend) => legend.textContent);
    real.unmount();

    const { container } = render(<CycleWizardSkeleton />);

    expect(marksOf(container)).toEqual(realLabels);
    expect(descriptionsOf(container)).toEqual(realDescriptions);
    expect(Array.from(container.querySelectorAll("legend")).map((legend) => legend.textContent)).toEqual(realLegends);
  });

  it("hold nothing that can be clicked inside the busy region of the wizard", () => {
    const { container } = render(<CycleWizardSkeleton />);

    expect(container.querySelector("a, button")).toBeNull();
  });

  it("show the details of a cycle: the five tabs and the labels of its overview", () => {
    const cycle = { stages: [], releasedAt: null, anonymityThreshold: null, cancelledReason: null, goalsWeight: 0.5, behavioralWeight: 0.5, assessmentStart: "2026-12-01", accomplishmentDeadline: null, verificationDeadline: null, state: "active" } as never;
    const real = render(<CycleOverview cycle={cycle} participants={[]} />);
    // The count cards hold terms too: the skeleton stands for the information card.
    const realTerms = termsOf(within(real.container).getByRole("region", { name: "Cycle Information" }));
    real.unmount();

    const { container } = render(<CycleDetailsSkeleton />);

    expect(tabWords(container)).toEqual(["Overview", "Reviewees", "Progress", "Results", "History"]);
    expect(termsOf(container)).toEqual(realTerms);
  });

  it("show the results: the export, the filters of the cycle and the department, and the headings of the real table", () => {
    const real = realHeadings(<ResultsTable caption="Results" rows={[]} context="cycle" emptyMessage="" />);

    const { container } = render(<ResultsSkeleton />);

    expect(headings(container)).toEqual(real);
    expect(filterWords(container)).toEqual(["All Review Cycles", "All Departments"]);
    // The export stands in the row of the filters, at its end, as the real one does.
    expect(screen.getByText("Export Results").closest('[data-slot="skeleton-filter"]')).toBeNull();
    expect(screen.getByText("Export Results").parentElement!.parentElement).toBe(container.querySelector('[data-slot="skeleton-filter"]')!.parentElement);
  });

  it("show one result: the title of the page, the cards of its numbers, and the titles of its cards", () => {
    render(<ResultHeaderSkeleton />);
    expect(screen.getByRole("heading", { level: 1, name: "Employee Evaluation Results" }).closest('[data-slot="record-header"]')).not.toBeNull();

    cleanup();
    render(<ResultSkeleton />);

    expect([...document.querySelectorAll('[data-slot="skeleton-term"]')].map((term) => term.textContent)).toEqual([
      "Overall Performance Rating",
      "Goals Performance",
      "Behavioral Performance",
    ]);
    for (const title of ["Goals Performance", "Behavioral Performance Ratings", "Overall Performance Summary"]) {
      expect(screen.getByText(title, { selector: "h2" })).toBeTruthy();
    }
  });
});

describe("the template list skeletons", () => {
  it("show the KPI list: a search with the status filter, the headings of the real table, and a pager", () => {
    const real = realHeadings(<GoalTemplateList templates={[]} isLoading />);

    const { container } = render(<GoalTemplateListSkeleton />);

    expect(headings(container)).toEqual(real);
    expect(filterWords(container)).toEqual(["All Statuses"]);
    expect(container.querySelector('[data-slot="skeleton-pager"]')).not.toBeNull();
  });

  // The server reads the cookie of the rows per page, so the loading state draws as many rows as the page will.
  it("draw the rows per page that the person chose for the KPI list, and ten for a value that no list offers", () => {
    document.cookie = "pms-page-size=20";
    const chosen = render(<GoalTemplateListSkeleton />);
    expect(chosen.container.querySelectorAll("tbody tr")).toHaveLength(20);
    chosen.unmount();

    document.cookie = "pms-page-size=7";
    expect(render(<GoalTemplateListSkeleton />).container.querySelectorAll("tbody tr")).toHaveLength(10);
    document.cookie = "pms-page-size=; max-age=0";
  });

  it("show the behavioral list with the headings of the real table", () => {
    const real = realHeadings(<BehavioralTemplateList templates={[]} isLoading />);

    const { container } = render(<BehavioralTemplateListSkeleton />);

    expect(headings(container)).toEqual(real);
    expect(filterWords(container)).toEqual(["All Statuses"]);
  });
});

describe("the loading route of each module page", () => {
  it.each([
    ["Goals", GoalsLoading, "Goals"],
    ["a goal report", GoalLoading, "Goals"],
    ["Review Cycles", CyclesLoading, "Review Cycles"],
    ["a new cycle", NewCycleLoading, "Create Review Cycle"],
    ["an edited cycle", EditCycleLoading, "Edit Review Cycle"],
    ["a cycle", CycleLoading, "Cycle Details"],
    ["Results", ResultsLoading, "Results"],
    ["a result", ResultLoading, "Employee Evaluation Results"],
    ["KPI templates", KpiLoading, "KPI Goal Templates"],
    ["behavioral templates", BehavioralLoading, "Behavioral Assessment Templates"],
  ])("%s shows its real heading and a status region that fades in, and no sentence of loading", (_name, Loading, title) => {
    const { container } = render(asRole("hr", <Loading />));

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeTruthy();
    expect(container.querySelectorAll('[role="status"].skeleton-reveal').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelector("p[role=status]")).toBeNull();
  });
});
