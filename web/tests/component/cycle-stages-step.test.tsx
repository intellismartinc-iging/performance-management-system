import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CycleStagesStep } from "@/features/review-cycles/components/cycle-stages-step";
import { newCycleDraft, type CycleDraft, type StageDraft } from "@/features/review-cycles/services/cycle-draft";
import { EMPLOYEES } from "./peer-setup";

const HR_EVALUATORS = [
  { employeeId: "iging", name: "Iging DotTech" },
  { employeeId: "hr", name: "Lebron James" },
  { employeeId: "admin", name: "System Administrator" },
];
const stage = (perspective: StageDraft["perspective"], deadline = "", evaluatorId = ""): StageDraft => ({ perspective, deadline, evaluatorId });
const SELF = stage("self", "2027-04-07");
const MANAGER = stage("manager", "2027-04-14");
const HR = stage("hr", "2027-04-21", "hr");
const STAGES = [SELF, MANAGER, HR];
const WITH_PEER = [SELF, MANAGER, stage("peer"), HR];

function renderStep(change: Partial<CycleDraft> = {}, errors: Record<string, string> = {}, hrEvaluators = HR_EVALUATORS) {
  const onEdit = vi.fn();
  const draft = { ...newCycleDraft(), stages: STAGES, participantIds: ["iging"], ...change };
  render(<CycleStagesStep draft={draft} options={{ employees: EMPLOYEES, hrEvaluators }} onEdit={onEdit} errors={errors} />);
  return onEdit;
}

const card = (name: string) => within(screen.getByRole("region", { name }));
const cardNames = () => screen.getAllByRole("region").map((one) => one.getAttribute("aria-label"));
const numberOf = (name: string) => screen.getByRole("region", { name }).querySelector('[data-slot="stage-number"]')?.textContent ?? null;
const contentOf = (name: string) =>
  within(card(name).getByRole("list", { name: `Evaluation Content of ${name}` }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);
const perspectivesOf = (onEdit: ReturnType<typeof vi.fn>) => (onEdit.mock.calls.at(-1)?.[0] as CycleDraft).stages.map((one) => one.perspective);

describe("the stage cards", () => {
  it("has a header, then a card for each stage in the order they unlock", () => {
    renderStep();

    expect(screen.getByRole("heading", { name: "Assessment Stages" })).toBeTruthy();
    expect(cardNames()).toEqual(["Self-Assessment", "Manager Assessment", "Peer Assessment", "Upward Assessment", "HR Assessment"]);
    expect((screen.getByLabelText(/^Self-Assessment Deadline/) as HTMLInputElement).value).toBe("2027-04-07");
    expect((screen.getByLabelText(/^HR Assessment Deadline/) as HTMLInputElement).value).toBe("2027-04-21");
  });

  it("numbers only the stages that run, as the server counts them", () => {
    renderStep();

    expect(["Self-Assessment", "Manager Assessment", "Peer Assessment", "HR Assessment"].map(numberOf)).toEqual([
      "Stage 1",
      "Stage 2",
      null,
      "Stage 3",
    ]);
  });

  it("shows the message of a stage on its own card, whatever cards are off", () => {
    renderStep({}, { "stages.2.deadline": "The deadline must be after the stage before it." });

    expect(screen.getByLabelText(/^HR Assessment Deadline/).getAttribute("aria-invalid")).toBe("true");
    expect(card("HR Assessment").getByText("The deadline must be after the stage before it.")).toBeTruthy();
  });

  it("marks self, manager, and HR as required, and offers peer and upward with a box", () => {
    renderStep();

    for (const name of ["Self-Assessment", "Manager Assessment", "HR Assessment"]) {
      expect(card(name).getByText("Required")).toBeTruthy();
      expect(card(name).queryByRole("checkbox")).toBeNull();
    }
    expect(screen.getByRole("checkbox", { name: "Include peer assessment" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Include upward assessment" })).not.toBeChecked();
    expect(card("Peer Assessment").queryByLabelText(/Deadline/)).toBeNull();
  });

  it("adds a peer stage before the HR stage, and keeps what is typed", async () => {
    const onEdit = renderStep();

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Include peer assessment" }));

    expect(perspectivesOf(onEdit)).toEqual(["self", "manager", "peer", "hr"]);
    expect((onEdit.mock.calls.at(-1)?.[0] as CycleDraft).stages[0]).toEqual(SELF);
  });

  it("removes a peer stage that is unchecked", async () => {
    const onEdit = renderStep({ stages: WITH_PEER });

    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Include peer assessment" }));

    expect(perspectivesOf(onEdit)).toEqual(["self", "manager", "hr"]);
  });

  it("reports the stage whose deadline changed, and keeps the others", async () => {
    const onEdit = renderStep({ stages: [stage("self"), MANAGER, HR] });

    await userEvent.setup().type(screen.getByLabelText(/^Self-Assessment Deadline/), "2027-04-08");

    const { stages } = onEdit.mock.calls.at(-1)?.[0] as CycleDraft;
    expect(stages.map((one) => one.perspective)).toEqual(["self", "manager", "hr"]);
    expect(stages[1]).toEqual(MANAGER);
    expect(stages[0]?.deadline).not.toBe("");
  });

  it("asks for the goal deadlines on the self card, also when goals are not chosen", () => {
    renderStep({ usesGoals: false });

    expect(card("Self-Assessment").getByLabelText(/^Manager Verification Deadline/)).toBeTruthy();
  });

  it("shows what each stage answers: peers and direct reports never read the goals", () => {
    renderStep({ stages: [SELF, MANAGER, stage("peer"), stage("upward"), HR] });

    const both = ["Goals Performance", "Behavioral Performance"];
    expect(["Self-Assessment", "Manager Assessment", "HR Assessment"].map(contentOf)).toEqual([both, both, both]);
    expect(["Peer Assessment", "Upward Assessment"].map(contentOf)).toEqual([["Behavioral Performance"], ["Behavioral Performance"]]);
  });

  it("says when an anonymous stage has nothing to assess", () => {
    renderStep({ stages: WITH_PEER, usesBehavioral: false });

    expect(card("Peer Assessment").getByText("Behavioral Performance is not chosen, so this stage has nothing to assess.")).toBeTruthy();
    expect(contentOf("Self-Assessment")).toEqual(["Goals Performance"]);
  });
});

describe("the HR evaluator", () => {
  it("offers the HR administrators who are not participants", async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(card("HR Assessment").getByRole("combobox", { name: "HR evaluator" }));

    expect(await screen.findByRole("option", { name: "System Administrator" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Iging DotTech" })).toBeNull();
  });

  it("reports the HR evaluator that HR picks", async () => {
    const onEdit = renderStep();
    const user = userEvent.setup();

    await user.click(screen.getByRole("combobox", { name: "HR evaluator" }));
    await user.click(await screen.findByRole("option", { name: "System Administrator" }));

    expect((onEdit.mock.calls.at(-1)?.[0] as CycleDraft).stages[2]?.evaluatorId).toBe("admin");
  });

  it("says when no HR evaluator is available", () => {
    renderStep({}, {}, []);

    expect(screen.getByText("No HR administrator of this company is available to evaluate.")).toBeTruthy();
  });
});

describe("the peers and the anonymity minimum", () => {
  it("has the peer block in the chosen peer card", () => {
    renderStep({ stages: WITH_PEER });

    expect(card("Peer Assessment").getByRole("button", { name: "Assign Peers per Employee" })).toBeTruthy();
    expect(card("Peer Assessment").getByLabelText("Anonymity Minimum")).toBeTruthy();
  });

  it("holds the minimum in the upward card when there is no peer stage", () => {
    renderStep({ stages: [SELF, MANAGER, stage("upward"), HR] }, { anonymityThreshold: "Use 2 or more." });

    expect(card("Upward Assessment").getByLabelText("Anonymity Minimum").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Use 2 or more.")).toBeTruthy();
  });

  it("asks the minimum once, with both anonymous stages", () => {
    renderStep({ stages: [SELF, MANAGER, stage("peer"), stage("upward"), HR] });

    expect(screen.getAllByLabelText("Anonymity Minimum")).toHaveLength(1);
  });

  it("shows no minimum without such a stage", () => {
    renderStep();

    expect(screen.queryByLabelText("Anonymity Minimum")).toBeNull();
  });
});
