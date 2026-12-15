import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EnrollPlanForm } from "@/features/pip/components/enroll-plan-form";
import { PlanRecord } from "@/features/pip/components/plan-record";
import { PipFormPage } from "@/features/pip/components/pip-form-page";
import { PlanningPanel } from "@/features/pip/components/planning-panel";
import { AddWeekPageForm } from "@/features/pip/components/add-week-page-form";
import type { ImprovementPlanDto } from "@pms/shared-types";

const guid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const TAKEN = { message: null, fieldErrors: {}, blockers: [] };

const { enroll, replace, evaluations, planWeek } = vi.hoisted(() => ({ enroll: vi.fn(), replace: vi.fn(), evaluations: vi.fn(), planWeek: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/pip/services/pip-actions", () => ({ enrollPlan: enroll, getEnrollmentEvaluations: evaluations, planWeek }));

beforeEach(() => {
  planWeek.mockReset().mockResolvedValue(TAKEN);
  enroll.mockReset().mockResolvedValue({ ...TAKEN, planId: guid(251) });
  evaluations.mockReset().mockResolvedValue({ kind: "ok", data: [{ snapshotId: guid(171), name: "Annual Review" }] });
  replace.mockClear();
});

async function choose(user: ReturnType<typeof userEvent.setup>, label: RegExp, option: string) {
  await user.click(screen.getByRole("combobox", { name: label }));
  await user.click(within(await screen.findByRole("listbox")).getByRole("option", { name: option }));
}

describe("EnrollPlanForm", () => {
  const employees = [
    { employeeId: guid(27), name: "Ana Cruz" },
    { employeeId: guid(28), name: "Ben Cruz" },
  ];

  it("enrolls the chosen employee with a title and a reason", async () => {
    const user = userEvent.setup();
    render(<EnrollPlanForm employees={employees} />);

    await choose(user, /^Employee/, "Ben Cruz");
    await user.type(screen.getByRole("textbox", { name: /^Plan Title/ }), "Release quality plan");
    await user.type(screen.getByRole("textbox", { name: /^Enrollment Reason/ }), "Defects reached production twice.");
    await choose(user, /^Source KPI Evaluation/, "Annual Review");
    await user.click(screen.getByRole("button", { name: "Enroll and Plan" }));

    expect(enroll).toHaveBeenCalledWith({
      employeeId: guid(28),
      title: "Release quality plan",
      enrollmentReason: "Defects reached production twice.",
      linkedEvaluationSnapshotId: guid(171),
    });
    expect(replace).toHaveBeenCalledExactlyOnceWith(`/pip/${guid(251)}/planning`);
  });

  it("names every missing field and sends nothing", async () => {
    render(<EnrollPlanForm employees={employees} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Enroll and Plan" }));

    expect(await screen.findByText("Choose an employee.")).toBeVisible();
    expect(screen.getAllByText("This field is required.")).toHaveLength(2);
    expect(enroll).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("AddWeekPageForm", () => {
  const source: ImprovementPlanDto["sources"][number] = {
    sourceId: guid(261), planId: guid(251), cycleId: guid(141), indicatorId: guid(62),
    frozenActual: 3, frozenTarget: 2, direction: "lower_is_better", unit: "defect", score: 2,
    matrixCriteriaJson: null, coveredByWeekId: null, exclusionReason: null, isReferralReviewed: true,
  };
  const week: ImprovementPlanDto["weeks"][number] = {
    weekId: guid(271), planId: guid(251), sourceId: source.sourceId, focus: "Earlier checklist",
    goalDescription: "Add a gate.", actions: null, support: null, targetValue: 1, unit: "defect",
    direction: "lower_is_better", startDate: "2026-11-23", endDate: "2026-11-29", status: "completed",
    followUpOfWeekId: null, followUpReason: null, assessmentReasonMissed: null,
    createdAt: "2026-11-23T00:00:00Z", updatedAt: "2026-11-30T00:00:00Z", update: null, assessment: null,
  };
  const props = { employee: "Ana Cruz", backHref: "/pip", plan: { planId: guid(251), weeks: [], sources: [source] } };
  async function fill(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByRole("textbox", { name: /^Section Title/ }), "Defect leakage");
    await user.type(screen.getByRole("textbox", { name: /^Improvement Goal/ }), "Add a smoke test gate.");
    await user.type(screen.getByRole("spinbutton", { name: /^Target/ }), "0");
    await user.type(screen.getByRole("textbox", { name: /^Measurement Unit/ }), "defect");
    await choose(user, /^Direction/, "Lower is better");
    await user.type(screen.getByLabelText(/^Week Start/), "2026-12-07");
  }

  it("ends the week six days after its start, and sends a target of 0 as a value", async () => {
    const user = userEvent.setup();
    render(<AddWeekPageForm {...props} />);
    await fill(user);

    expect(screen.getByLabelText("Week Ending")).toHaveValue("2026-12-13");
    // Derived from the start, so it is shown disabled (not read-only: a read-only date still looks editable).
    expect(screen.getByLabelText("Week Ending")).toBeDisabled();
    expect(screen.getByLabelText("Week Ending")).not.toHaveAttribute("readonly");
    await choose(user, /^Focus Indicator/, "Indicator 1");
    await user.click(screen.getByRole("button", { name: "Add Weekly Plan" }));

    expect(planWeek).toHaveBeenCalledWith(guid(251),
      expect.objectContaining({ startDate: "2026-12-07", endDate: "2026-12-13", targetValue: 0, direction: "lower_is_better", sourceId: source.sourceId }),
    );
  });

  it("asks for the reason of a follow-up week", async () => {
    const user = userEvent.setup();
    render(<AddWeekPageForm {...props} plan={{ ...props.plan, sources: [], weeks: [week] }} />);
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Add Weekly Plan" }));

    expect(await screen.findByText("Explain why this follow-up week is needed.")).toBeVisible();
    expect(planWeek).not.toHaveBeenCalled();
  });

  it("names a missing target instead of sending zero", async () => {
    const user = userEvent.setup();
    render(<AddWeekPageForm {...props} />);
    await user.click(screen.getByRole("button", { name: "Add Weekly Plan" }));

    expect(await screen.findByText("Enter a target.")).toBeVisible();
    expect(planWeek).not.toHaveBeenCalled();
  });
});

describe("PlanningPanel", () => {
  const source = (sourceId: string, extra: object = {}) => ({
    sourceId,
    planId: guid(251), cycleId: guid(141), indicatorId: guid(62), direction: "lower_is_better",
    score: null, matrixCriteriaJson: null,
    frozenActual: 3,
    frozenTarget: 2,
    unit: "count",
    coveredByWeekId: null,
    exclusionReason: null,
    isReferralReviewed: true,
    ...extra,
  });
  const actions = { onActivate: vi.fn(), onExclude: vi.fn(), onRestore: vi.fn(), onReview: vi.fn() };

  beforeEach(() => {
    for (const action of Object.values(actions)) action.mockReset().mockResolvedValue(TAKEN);
  });

  it("lists every reason the plan cannot start", async () => {
    actions.onActivate.mockResolvedValue({
      message: "The plan cannot start yet.",
      fieldErrors: {},
      blockers: ["Plan at least one week.", "Plan a week for this indicator or exclude it."],
    });
    const user = userEvent.setup();
    render(<PlanRecord title="Improvement Plan" state="draft" actions={{ activate: actions.onActivate, cancel: vi.fn() }}>{null}</PlanRecord>);

    await user.click(screen.getByRole("button", { name: "Activate Plan" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Activate Plan" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("The plan cannot start yet.");
    expect(within(alert).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Plan at least one week.",
      "Plan a week for this indicator or exclude it.",
    ]);
  });

  it("colors each coverage by what it means: open yellow, excluded gray, covered blue", () => {
    render(
      <PlanningPanel
        sources={[source(guid(261)), source(guid(262), { exclusionReason: "Role changed." }), source(guid(263), { coveredByWeekId: guid(271) })]}
        {...actions}
      />,
    );
    const chip = (label: string) => screen.getByText(label).parentElement;

    expect(chip("Unaddressed")).toHaveClass("bg-(--pms-review-active-surface)");
    expect(chip("Excluded")).toHaveClass("bg-(--pms-review-neutral-surface)");
    expect(chip("Covered")).toHaveClass("bg-(--pms-review-complete-surface)");
  });

  it("excludes an open indicator with its reason, restores an excluded one, and reviews a later referral", async () => {
    const user = userEvent.setup();
    render(
      <PlanningPanel
        sources={[source(guid(261)), source(guid(262), { exclusionReason: "Role changed." }), source(guid(263), { coveredByWeekId: guid(271), isReferralReviewed: false })]}
        {...actions}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Exclude Indicator 1" }));
    await user.type(within(await screen.findByRole("dialog")).getByRole("textbox"), "Indicator retired.");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Exclude" }));
    await user.click(screen.getByRole("button", { name: "Restore Indicator 2" }));
    await user.click(screen.getByRole("button", { name: "Mark Indicator 3 Reviewed" }));

    expect(actions.onExclude).toHaveBeenCalledWith(guid(261), { exclusionReason: "Indicator retired." });
    expect(actions.onRestore).toHaveBeenCalledWith(guid(262));
    expect(actions.onReview).toHaveBeenCalledWith(guid(263));
    expect(screen.queryByRole("button", { name: "Activate Plan" })).toBeNull();
  });
});

// The header of a plan stays put only where there is room. On a phone the page scrolls as one:
// a second scroll box inside it left the plan a small window that caught half of the swipes.
describe("PlanRecord scrolling", () => {
  it("limits its height and scrolls its body only where the header is pinned", () => {
    render(<PlanRecord title="Improvement Plan" state="active">Body</PlanRecord>);
    const body = screen.getByRole("region", { name: "Improvement Plan content" });
    const boxes = [body, body.parentElement!, body.parentElement!.parentElement!];

    expect(body).toHaveClass("pinned:overflow-y-auto");
    for (const box of boxes) {
      for (const always of ["overflow-y-auto", "h-full", "min-h-0"]) expect(box).not.toHaveClass(always);
    }
  });
});

describe("PipFormPage scrolling", () => {
  it("limits its height and scrolls its body only where the header is pinned", () => {
    render(<PipFormPage title="Add Weekly Plan" backHref="/pip">Body</PipFormPage>);
    const body = screen.getByRole("region", { name: "Add Weekly Plan content" });

    expect(body).toHaveClass("pinned:overflow-y-auto");
    for (const box of [body, body.parentElement!]) {
      for (const always of ["overflow-y-auto", "h-full", "min-h-0"]) expect(box).not.toHaveClass(always);
    }
  });
});
