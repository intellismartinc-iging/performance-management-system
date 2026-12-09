import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ImprovementPlanDto } from "@pms/shared-types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { JournalEntryForm } from "@/features/employee-files/components/journal-entry-form";
import { NoticeDetail } from "@/features/employee-files/components/notice-detail";
import { NoticeDraftForm } from "@/features/employee-files/components/notice-draft-form";
import { AddWeekPageForm } from "@/features/pip/components/add-week-page-form";
import { AssessForm } from "@/features/pip/components/assess-form";
import { EnrollPlanForm } from "@/features/pip/components/enroll-plan-form";
import { PlanPlanningForm } from "@/features/pip/components/plan-planning-form";
import { ProgressForm } from "@/features/pip/components/progress-form";

// A field that has a value must not keep the error of the empty field (the PIP enrollment screenshot, 2026-12-09).
// Each test submits an empty form, then fills one field at a time: that field turns valid and the others stay invalid.

const guid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const TAKEN = { message: null, fieldErrors: {}, blockers: [] };
const { enroll, savePlanning, planWeek, push, replace, evaluations } = vi.hoisted(() => ({
  enroll: vi.fn(),
  savePlanning: vi.fn(),
  planWeek: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  evaluations: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace }) }));
vi.mock("@/features/pip/services/pip-actions", () => ({ enrollPlan: enroll, savePlanning, planWeek, getEnrollmentEvaluations: evaluations }));

type User = ReturnType<typeof userEvent.setup>;
const box = (role: "textbox" | "combobox" | "spinbutton" | "button", name: RegExp) => screen.getByRole(role, { name });

async function choose(user: User, name: RegExp, option: string) {
  await user.click(screen.getByRole("combobox", { name }));
  await user.click(within(await screen.findByRole("listbox")).getByRole("option", { name: option }));
}

beforeEach(() => {
  enroll.mockReset().mockResolvedValue({ ...TAKEN, planId: guid(251) });
  savePlanning.mockReset().mockResolvedValue(TAKEN);
  planWeek.mockReset().mockResolvedValue(TAKEN);
  evaluations.mockReset().mockResolvedValue({ kind: "ok", data: [] });
  push.mockReset();
  replace.mockReset();
});

describe("PIP enrollment", () => {
  const employees = [{ employeeId: guid(28), name: "Ben Cruz" }];

  it("clears each error when its field gets a value, and keeps the others", async () => {
    const user = userEvent.setup();
    render(<EnrollPlanForm employees={employees} />);
    await user.click(screen.getByRole("button", { name: "Enroll and Plan" }));

    expect(box("combobox", /^Employee/)).toBeInvalid();
    expect(box("textbox", /^Plan Title/)).toBeInvalid();
    expect(box("textbox", /^Enrollment Reason/)).toBeInvalid();

    await choose(user, /^Employee/, "Ben Cruz");
    expect(box("combobox", /^Employee/)).toBeValid();
    expect(screen.queryByText("Choose an employee.")).toBeNull();
    expect(box("textbox", /^Plan Title/)).toBeInvalid();

    await user.type(box("textbox", /^Plan Title/), "R");
    expect(box("textbox", /^Plan Title/)).toBeValid();
    expect(box("textbox", /^Enrollment Reason/)).toBeInvalid();

    await user.type(box("textbox", /^Enrollment Reason/), "D");
    expect(box("textbox", /^Enrollment Reason/)).toBeValid();
    expect(screen.queryByText("This field is required.")).toBeNull();
  });

  // The other possible cause: the API refusing a filled form. A full form sends its body and shows no error.
  it("sends a filled form and shows no field error", async () => {
    const user = userEvent.setup();
    render(<EnrollPlanForm employees={employees} />);
    await choose(user, /^Employee/, "Ben Cruz");
    await user.type(box("textbox", /^Plan Title/), "Release plan");
    await user.type(box("textbox", /^Enrollment Reason/), "Defects reached production.");
    await user.click(screen.getByRole("button", { name: "Enroll and Plan" }));

    expect(enroll).toHaveBeenCalledWith({ employeeId: guid(28), title: "Release plan", enrollmentReason: "Defects reached production.", linkedEvaluationSnapshotId: null });
    expect(screen.queryByText("This field is required.")).toBeNull();
    expect(box("textbox", /^Plan Title/)).toBeValid();
  });
});

describe("the PIP weekly section", () => {
  const source: ImprovementPlanDto["sources"][number] = {
    sourceId: guid(261), planId: guid(251), cycleId: guid(141), indicatorId: guid(62),
    frozenActual: 3, frozenTarget: 2, direction: "lower_is_better", unit: "defect", score: 2,
    matrixCriteriaJson: null, coveredByWeekId: null, exclusionReason: null, isReferralReviewed: true,
  };

  it("on the add page, clears the target and the start when they get a value", async () => {
    const user = userEvent.setup();
    render(<AddWeekPageForm employee="Ana Cruz" backHref="/pip" plan={{ planId: guid(251), weeks: [], sources: [source] }} />);
    await user.click(screen.getByRole("button", { name: "Add Weekly Section" }));

    expect(box("spinbutton", /^Target/)).toBeInvalid();
    expect(screen.getByLabelText(/^Week Start/)).toBeInvalid();
    expect(box("textbox", /^Measurement Unit/)).toBeInvalid();

    await user.type(box("spinbutton", /^Target/), "1");
    expect(box("spinbutton", /^Target/)).toBeValid();
    expect(box("textbox", /^Measurement Unit/)).toBeInvalid();

    await user.type(screen.getByLabelText(/^Week Start/), "2026-12-07");
    expect(screen.getByLabelText(/^Week Start/)).toBeValid();
    expect(screen.queryByText("Check the highlighted fields.")).not.toBeNull();
  });

  it("on the planning page, clears the plan details and the week fields one by one", async () => {
    const user = userEvent.setup();
    render(
      <PlanPlanningForm
        employee="Ana Cruz"
        backHref="/pip"
        coverage={<div />}
        plan={{ planId: guid(251), state: "draft", title: null, enrollmentReason: null, weeks: [], sources: [source], linkedEvaluationName: null, linkedEvaluationSnapshotId: null }}
      />,
    );
    // An untouched first week is skipped: touch it, so that its other fields are checked.
    await user.type(box("textbox", /^Section Title/), "Leakage");
    await user.click(screen.getByRole("button", { name: "Save Planning Draft" }));

    expect(box("textbox", /^Plan Title/)).toBeInvalid();
    expect(box("textbox", /^Enrollment Reason/)).toBeInvalid();
    expect(box("spinbutton", /^Target/)).toBeInvalid();

    await user.type(box("textbox", /^Plan Title/), "Plan");
    expect(box("textbox", /^Plan Title/)).toBeValid();
    expect(box("textbox", /^Enrollment Reason/)).toBeInvalid();

    await user.type(box("spinbutton", /^Target/), "2");
    expect(box("spinbutton", /^Target/)).toBeValid();
    expect(box("textbox", /^Measurement Unit/)).toBeInvalid();
    expect(savePlanning).not.toHaveBeenCalled();
  });
});

describe("the PIP progress and assessment forms", () => {
  it("clears the actual when it is typed", async () => {
    const user = userEvent.setup();
    render(<ProgressForm canSubmit onSave={vi.fn().mockResolvedValue(TAKEN)} />);
    await user.click(screen.getByRole("button", { name: "Submit Progress" }));

    expect(box("spinbutton", /^Actual/)).toBeInvalid();
    await user.type(box("spinbutton", /^Actual/), "2");
    expect(box("spinbutton", /^Actual/)).toBeValid();
    expect(box("textbox", /^Remarks/)).toBeInvalid();
  });

  it("clears the verified actual and the remarks one by one", async () => {
    const user = userEvent.setup();
    render(<AssessForm hasSubmittedUpdate onAssess={vi.fn().mockResolvedValue(TAKEN)} />);
    await user.click(screen.getByRole("button", { name: "Assess Week" }));

    expect(box("spinbutton", /^Verified Actual/)).toBeInvalid();
    expect(box("textbox", /^Remarks/)).toBeInvalid();
    await user.type(box("spinbutton", /^Verified Actual/), "1");
    expect(box("spinbutton", /^Verified Actual/)).toBeValid();
    expect(box("textbox", /^Remarks/)).toBeInvalid();
    await user.type(box("textbox", /^Remarks/), "Checked.");
    expect(box("textbox", /^Remarks/)).toBeValid();
  });
});

describe("the 202 Files forms", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-05T04:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  async function pickDay(user: User, field: RegExp, day: RegExp) {
    await user.click(screen.getByRole("button", { name: field }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: day }));
  }

  it("clears each problem of a new journal entry as its field gets a value", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue({ message: null, fieldErrors: {} });
    render(<JournalEntryForm employeeId={guid(27)} recordedBy="Maria Angeles" cycles={[]} onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: "Save Entry" }));

    expect(box("button", /^Entry Date/)).toBeInvalid();
    expect(box("combobox", /^Entry Type/)).toBeInvalid();
    expect(box("textbox", /^Title/)).toBeInvalid();
    expect(box("textbox", /^Description\/ Observation/)).toBeInvalid();

    await user.type(box("textbox", /^Title/), "Helped");
    expect(box("textbox", /^Title/)).toBeValid();
    await choose(user, /^Entry Type/, "Achievement");
    expect(box("combobox", /^Entry Type/)).toBeValid();
    await pickDay(user, /^Entry Date/, /December 4th, 2026/);
    expect(box("button", /^Entry Date/)).toBeValid();
    expect(box("textbox", /^Description\/ Observation/)).toBeInvalid();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("clears each problem of a new notice as its field gets a value", async () => {
    const user = userEvent.setup();
    render(<NoticeDraftForm employeeId={guid(27)} today="2026-12-05" onSave={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Save Draft For Review" }));

    expect(box("combobox", /^Category/)).toBeInvalid();
    expect(box("textbox", /^Subject/)).toBeInvalid();
    expect(box("textbox", /^Notice Body/)).toBeInvalid();

    await user.type(box("textbox", /^Subject/), "Late");
    expect(box("textbox", /^Subject/)).toBeValid();
    await choose(user, /^Category/, "Attendance");
    expect(box("combobox", /^Category/)).toBeValid();
    expect(box("textbox", /^Notice Body/)).toBeInvalid();
  });

  it("clears the problem of the explanation of an employee when they write it", async () => {
    const user = userEvent.setup();
    const notice = {
      noticeId: guid(231), employeeId: guid(27), category: "conduct", subject: "Overtime", body: "Body.", explanationDeadline: "2026-12-10",
      incidentDate: null, incidentReference: null, status: "issued", explanationText: null, explanationSubmittedAt: null, earlyCloseReason: null,
      cancelReason: null, issuedAt: "2026-12-01T01:00:00.000Z", closedAt: null, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z",
    } as const;
    render(<NoticeDetail notice={notice} onRespond={vi.fn()} onRead={vi.fn().mockResolvedValue({ message: null, fieldErrors: {} })} />);
    await user.click(screen.getByRole("button", { name: "Submit Explanation" }));

    expect(box("textbox", /^Your explanation/)).toBeInvalid();
    await user.type(box("textbox", /^Your explanation/), "I was late.");
    expect(box("textbox", /^Your explanation/)).toBeValid();
  });
});
