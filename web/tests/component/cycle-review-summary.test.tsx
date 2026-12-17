import type { ReviewCycleOptionsDto, ReviewCycleReadinessDto } from "@pms/shared-types";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CycleReviewSummary } from "@/features/review-cycles/components/cycle-review-summary";
import { newCycleDraft, type CycleDraft, type StageDraft } from "@/features/review-cycles/services/cycle-draft";
import { EMPLOYEES } from "./peer-setup";

const OPTIONS: ReviewCycleOptionsDto = {
  employees: EMPLOYEES,
  kpiTemplates: [{ templateId: "k1", name: "Engineer goals", position: "Software Engineer", version: 1 }],
  behavioralTemplates: [{ templateId: "b1", name: "Quarterly review", version: 3 }],
  hrEvaluators: [{ employeeId: "hr", name: "Lebron James" }],
};
const stage = (perspective: StageDraft["perspective"], deadline: string, evaluatorId = ""): StageDraft => ({ perspective, deadline, evaluatorId });
const STAGES = [stage("self", "2027-04-07"), stage("manager", "2027-04-14"), stage("hr", "2027-04-21", "hr")];
const DRAFT: CycleDraft = {
  ...newCycleDraft(),
  name: "CY2027-Q1",
  description: "Quarterly check",
  evaluationStart: "2027-01-01",
  evaluationEnd: "2027-03-31",
  assessmentStart: "2027-04-01",
  accomplishmentDeadline: "2027-04-03",
  verificationDeadline: "2027-04-10",
  goalsWeight: "60",
  behavioralWeight: "40",
  participantIds: ["iging", "maria"],
  behavioralPositionChoices: { "Software Engineer": "b1" },
  stages: STAGES,
};

function renderSummary(change: Partial<CycleDraft> = {}, issues?: ReviewCycleReadinessDto) {
  render(<CycleReviewSummary draft={{ ...DRAFT, ...change }} options={OPTIONS} issues={issues} />);
}

const group = (name: string) => screen.getByRole("group", { name });
const card = (name: string) => within(group(name));
const numberOf = (name: string) => group(name).parentElement?.querySelector(":scope > span")?.textContent;
/** The value beside a term, inside an element. */
const valueOf = (inside: HTMLElement, term: string) =>
  within(inside).getByText(term, { selector: "dt" }).nextElementSibling?.textContent;
const region = (name: string) => screen.getByRole("region", { name });

const CARDS = [
  ["Cycle Details", "General settings, time frames, and high-level evaluation description"],
  ["Selected Reviewees", "2 reviewees selected across 2 departments"],
  ["Evaluation Setup", "Score weighting model and role-based template mappings"],
  ["Assessment Workflow & Visibility Rules", "Sequential milestone calendar and cross-role privacy matrix"],
] as const;

describe("the four cards of the review step", () => {
  it("numbers them, and says what each holds", () => {
    renderSummary();

    expect(CARDS.map(([title]) => numberOf(title))).toEqual(["1", "2", "3", "4"]);
    for (const [title, note] of CARDS) expect(card(title).getByText(note)).toBeTruthy();
  });

  it("shows the details of the cycle", () => {
    renderSummary();
    const details = group("Cycle Details");

    expect(["Cycle Name", "Review Type", "Assessment Kickoff", "Description", "Evaluation Period"].map((term) => valueOf(details, term))).toEqual([
      "CY2027-Q1",
      "Standard Performance Review",
      "Apr 1, 2027",
      "Quarterly check",
      "Jan 1 - Mar 31, 2027",
    ]);
  });

  it("says Not set for what is empty", () => {
    renderSummary({ name: " ", description: "", assessmentStart: "" });

    for (const term of ["Cycle Name", "Description", "Assessment Kickoff"]) expect(valueOf(group("Cycle Details"), term)).toBe("Not set");
  });

  it("moves no field: nothing on the step can be typed in or marked wrong", () => {
    renderSummary({ name: "", stages: [stage("self", ""), stage("manager", ""), stage("hr", "")] });

    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
    expect(document.querySelectorAll('input[type="date"]')).toHaveLength(0);
  });
});

describe("the selected reviewees", () => {
  it("lists the selected ones only, with no box to tick", () => {
    renderSummary();
    const table = within(card("Selected Reviewees").getByRole("table"));

    expect(table.getByText("Iging DotTech")).toBeTruthy();
    expect(table.getByText("Maria Santos")).toBeTruthy();
    expect(table.queryByText("Juan Cruz")).toBeNull();
    expect(card("Selected Reviewees").queryByRole("checkbox")).toBeNull();
    expect(screen.queryByText("2 selected")).toBeNull();
  });

  it("is searched and filtered", async () => {
    renderSummary();
    const reviewees = card("Selected Reviewees");

    await userEvent.setup().type(reviewees.getByRole("searchbox", { name: "Search" }), "maria");

    expect(within(reviewees.getByRole("table")).queryByText("Iging DotTech")).toBeNull();
    expect(reviewees.getByRole("combobox", { name: "Department" })).toBeTruthy();
    expect(reviewees.getByRole("combobox", { name: "Position" })).toBeTruthy();
  });

  it("counts one reviewee of one department", () => {
    renderSummary({ participantIds: ["maria"] });

    expect(card("Selected Reviewees").getByText("1 reviewee selected across 1 department")).toBeTruthy();
  });

  it("says when none is selected", () => {
    renderSummary({ participantIds: [] });

    expect(card("Selected Reviewees").getByText("No reviewees selected.")).toBeTruthy();
  });
});

describe("the evaluation setup", () => {
  it("shows the chosen components and their weights, and lets nothing change", () => {
    renderSummary();
    const setup = card("Evaluation Setup");

    expect(setup.getByRole("checkbox", { name: "Goals Performance" })).toBeChecked();
    expect(setup.getByRole("checkbox", { name: "Goals Performance" })).toHaveAttribute("aria-disabled", "true");
    const weight = setup.getByRole("textbox", { name: "Goals Performance weight, percent" });
    expect([(weight as HTMLInputElement).value, (weight as HTMLInputElement).readOnly]).toEqual(["60", true]);
  });

  it("shows a weight that cannot be read as it was typed", () => {
    renderSummary({ goalsWeight: "abc" });

    const weight = card("Evaluation Setup").getByRole("textbox", { name: "Goals Performance weight, percent" });
    expect((weight as HTMLInputElement).value).toBe("abc");
  });

  it("says in plain words that no component is chosen, with no error", () => {
    renderSummary({ usesGoals: false, usesBehavioral: false });
    const setup = card("Evaluation Setup");

    expect(setup.getByText("No component is chosen.")).toBeTruthy();
    expect(setup.queryByText("Choose at least one component.")).toBeNull();
    expect(setup.queryByRole("alert")).toBeNull();
  });

  it("names the templates of each position", () => {
    renderSummary();
    const engineers = screen.getByRole("group", { name: "Software Engineer" });

    expect(within(engineers).getByText("1 reviewee assigned to this position")).toBeTruthy();
    expect(valueOf(engineers, "Goals Performance Template")).toBe("Engineer goals · v1");
    expect(valueOf(engineers, "Behavioral Performance Template")).toBe("Quarterly review · v3");
    expect(valueOf(screen.getByRole("group", { name: "Product Designer" }), "Goals Performance Template")).toBe("No published template");
    expect(within(group("Evaluation Setup")).queryByRole("combobox")).toBeNull();
    expect(within(group("Evaluation Setup")).queryByRole("searchbox")).toBeNull();
  });
});

describe("the workflow and the visibility", () => {
  it("shows the stages that run, with their deadlines, and nothing to tick", () => {
    renderSummary();
    const workflow = card("Assessment Workflow & Visibility Rules");

    expect(workflow.getAllByRole("region").map((one) => one.getAttribute("aria-label"))).toEqual([
      "Self-Assessment",
      "Manager Assessment",
      "HR Assessment",
      // The matrix below the stages scrolls sideways on a narrow phone.
      "Visibility and permissions matrix",
    ]);
    expect(valueOf(region("Self-Assessment"), "Self-Assessment Deadline")).toBe("Apr 7, 2027");
    expect(valueOf(region("Self-Assessment"), "Employee Accomplishment Deadline")).toBe("Apr 3, 2027");
    expect(valueOf(region("Self-Assessment"), "Manager Verification Deadline")).toBe("Apr 10, 2027");
    expect(valueOf(region("HR Assessment"), "HR evaluator")).toBe("Lebron James");
    expect(workflow.queryByText("Required")).toBeNull();
    expect(screen.queryByRole("checkbox", { name: "Include peer assessment" })).toBeNull();
  });

  it("says how many reviewees have their peers", () => {
    const stages = [STAGES[0]!, STAGES[1]!, stage("peer", "2027-04-18"), STAGES[2]!];
    renderSummary({ stages, peerChoices: { iging: ["juan", "ana", "leo"] } });
    const peer = region("Peer Assessment");

    expect(within(peer).getByText("1 of 2 reviewees configured")).toBeTruthy();
    expect(valueOf(peer, "Anonymity Minimum")).toBe("3");
    expect(within(peer).queryByRole("button")).toBeNull();
  });

  it("keeps the minimum with the upward stage when there is no peer stage", () => {
    renderSummary({ stages: [STAGES[0]!, stage("upward", "2027-04-18"), STAGES[2]!], anonymityMinimum: "4" });

    expect(valueOf(region("Upward Assessment"), "Anonymity Minimum")).toBe("4");
  });

  it("shows who reads the assessments, and lets nothing change", () => {
    renderSummary({ managerVisible: false });
    const visibility = card("Assessment Visibility");

    expect(visibility.getByRole("checkbox", { name: "Employee, Self-Assessment" })).toBeChecked();
    expect(visibility.getByRole("checkbox", { name: "Manager, Self-Assessment" })).not.toBeChecked();
    for (const box of visibility.getAllByRole("checkbox")) expect(box).toHaveAttribute("aria-disabled", "true");
  });
});

describe("what blocks the launch", () => {
  it("stands above the cards", () => {
    renderSummary({}, [{ step: "stages", field: "stages.0.deadline", message: "Set the deadline of stage 1." }]);

    const list = screen.getByRole("list", { name: "Before launch" });
    expect(list.compareDocumentPosition(group("Cycle Details")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
