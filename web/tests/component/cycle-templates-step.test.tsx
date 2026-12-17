import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { CycleTemplatesStep } from "@/features/review-cycles/components/cycle-templates-step";
import type { TemplateChoices } from "@/features/review-cycles/services/position-assignments";

const IGING = "284ddc9e-ebe4-468d-945f-fb18af72e622";
const JUN = "00000000-0000-0000-0000-000000000031";
const MARIA = "00000000-0000-0000-0000-000000000022";
const ADMIN = "6293e9c7-6495-4555-85a9-1eccebc6d34c";
const KPI_A = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
const KPI_B = "3f2504e0-4f89-41d3-9a0c-0305e82c3302";
const KPI_MANAGER = "3f2504e0-4f89-41d3-9a0c-0305e82c3303";
const BEH_1 = "3f2504e0-4f89-41d3-9a0c-0305e82c3311";
const BEH_2 = "3f2504e0-4f89-41d3-9a0c-0305e82c3312";

const person = (employeeId: string, name: string, position: string | null) => ({
  employeeId,
  name,
  position,
  department: "Engineering",
  employeeCode: "EMP-001",
  managerId: null,
  managerName: null,
});
const PARTICIPANTS = [
  person(IGING, "Iging DotTech", "Software Engineer"),
  person(JUN, "Jun Cruz", "Software Engineer"),
  person(MARIA, "Maria Santos", "Engineering Manager"),
  person(ADMIN, "System Administrator", null),
];
const KPI_TEMPLATES = [
  { templateId: KPI_A, name: "Engineer goals", position: "Software Engineer", version: 2 },
  { templateId: KPI_B, name: "Engineer goals (new)", position: "Software Engineer", version: 1 },
  { templateId: KPI_MANAGER, name: "Manager goals", position: "Engineering Manager", version: 1 },
];
const BEHAVIORAL = [
  { templateId: BEH_1, name: "Quarterly review", version: 1 },
  { templateId: BEH_2, name: "Peer feedback", version: 3 },
];
const NO_CHOICES: TemplateChoices = { kpiChoices: {}, kpiPositionChoices: {}, behavioralPositionChoices: {} };

type Props = Partial<React.ComponentProps<typeof CycleTemplatesStep>>;

function renderStep(props: Props = {}) {
  const onChange = vi.fn();
  render(
    <CycleTemplatesStep
      participants={PARTICIPANTS}
      kpiTemplates={KPI_TEMPLATES}
      behavioralTemplates={BEHAVIORAL}
      choices={NO_CHOICES}
      onChange={onChange}
      {...props}
    />,
  );
  return onChange;
}

/** The step with its choices kept, as the wizard keeps them. */
function Kept({ start = NO_CHOICES }: { start?: TemplateChoices }) {
  const [choices, setChoices] = useState(start);
  return (
    <CycleTemplatesStep
      participants={PARTICIPANTS}
      kpiTemplates={KPI_TEMPLATES}
      behavioralTemplates={BEHAVIORAL}
      choices={choices}
      onChange={setChoices}
    />
  );
}

const card = (position: string) => within(screen.getByRole("group", { name: position }));
const goals = (position: string) => card(position).getByRole("combobox", { name: /Goals Performance Template/ });
const behavior = (position: string) => card(position).getByRole("combobox", { name: /Behavioral Performance Template/ });

async function pick(user: ReturnType<typeof userEvent.setup>, box: HTMLElement, option: string) {
  await user.click(box);
  await user.click(await screen.findByRole("option", { name: option }));
}

describe("CycleTemplatesStep, the positions", () => {
  it("is the third card of the step, with its line", () => {
    renderStep();

    expect(screen.getByRole("group", { name: "Position Template Assignments" })).toBeTruthy();
    expect(screen.getByText("Set default templates for each position. You can customize individual assignments if needed.")).toBeTruthy();
    expect(screen.getByText("3")).toHaveAttribute("aria-hidden", "true");
  });

  it("has one card for each position, those with none last, with the count of its people", () => {
    renderStep();

    const names = ["Engineering Manager", "Software Engineer", "No position"];
    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(names);
    expect(card("Software Engineer").getByText("2 reviewees assigned to this position")).toBeTruthy();
    expect(card("No position").getByText("1 reviewee assigned to this position")).toBeTruthy();
  });

  // The sidebar takes part of the screen: the width of the card decides, not the width of the screen.
  it("sets the two selects side by side only where the card is wide enough", () => {
    renderStep();

    const group = screen.getByRole("group", { name: "Software Engineer" });
    expect(group).toHaveClass("@container");
    expect(goals("Software Engineer").closest(".grid.border-t")).toHaveClass("@4xl:grid-cols-2");
  });

  it("searches the positions by name, and says when none matches", async () => {
    renderStep();
    const user = userEvent.setup();
    const search = screen.getByRole("searchbox", { name: "Search positions" });
    expect(search).toHaveAttribute("placeholder", "Search position...");

    await user.type(search, "soft");
    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(["Software Engineer"]);

    await user.clear(search);
    await user.type(search, "zzz");
    expect(screen.getByText("No positions match your search.")).toBeTruthy();
  });

  it("asks for reviewees first when there are none", () => {
    renderStep({ participants: [] });

    expect(screen.getByText("Select reviewees first.")).toBeTruthy();
    expect(screen.queryByRole("searchbox")).toBeNull();
  });
});

describe("CycleTemplatesStep, KPI goal templates of a position", () => {
  it("shows the one published template of a position, which cannot be changed", () => {
    renderStep();

    expect(goals("Engineering Manager")).toHaveTextContent("Manager goals · v1");
    expect(goals("Engineering Manager")).toHaveAttribute("data-disabled");
  });

  it("asks for a choice when several share the position, and keeps the personal choices", async () => {
    const onChange = renderStep({ choices: { ...NO_CHOICES, kpiChoices: { [IGING]: KPI_A } } });

    expect(goals("Software Engineer")).toHaveTextContent("Select template");
    await pick(userEvent.setup(), goals("Software Engineer"), "Engineer goals (new) · v1");

    expect(onChange).toHaveBeenCalledWith({
      ...NO_CHOICES,
      kpiChoices: { [IGING]: KPI_A },
      kpiPositionChoices: { "Software Engineer": KPI_B },
    });
  });

  it("says why a position has no template, and has nothing to choose", () => {
    renderStep({ kpiTemplates: [] });

    expect(goals("Software Engineer")).toHaveAttribute("data-disabled");
    expect(card("Software Engineer").getByText("No published template for the position Software Engineer.")).toBeTruthy();
    expect(card("No position").getByText("No position, so no KPI goal template can match.")).toBeTruthy();
  });

  it("links the preview of a chosen template to its page in a new tab, and waits without one", () => {
    renderStep();

    const link = card("Engineering Manager").getByRole("link", { name: /Preview Template.*goals/i });
    expect(link).toHaveAttribute("href", `/reviews/templates/kpi-goal-template/${KPI_MANAGER}`);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(card("Software Engineer").getByRole("button", { name: /Preview Template.*goals/i })).toBeDisabled();
  });

  // The version stands at the end of a long name: cut off, two versions read the same.
  it("lets a long template name wrap in its select, also in the choice of one person", async () => {
    render(<Kept />);
    await userEvent.setup().click(card("Software Engineer").getByRole("button", { name: "Customize individual assignments" }));

    for (const select of card("Software Engineer").getAllByRole("combobox")) {
      expect(select).toHaveClass("whitespace-normal", "data-[size=default]:h-auto");
    }
  });

  it("tells templates of one name apart by version, and by id when the version is the same too", async () => {
    const other = "9a1b2c3d-4f89-41d3-9a0c-0305e82c3302";
    const twin = (templateId: string) => ({ templateId, name: "Engineer goals", position: "Software Engineer", version: 1 });
    renderStep({ kpiTemplates: [twin(KPI_A), twin(other)] });

    await userEvent.setup().click(goals("Software Engineer"));

    expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual([
      "Engineer goals · v1 · 3f2504e0",
      "Engineer goals · v1 · 9a1b2c3d",
    ]);
  });
});

describe("CycleTemplatesStep, the choice of one person", () => {
  const open = () => card("Software Engineer").getByRole("button", { name: "Customize individual assignments" });

  it("offers to customize only where there is more than one template to choose", () => {
    renderStep();

    expect(open()).toHaveAttribute("aria-expanded", "false");
    expect(card("Engineering Manager").queryByRole("button", { name: /Customize/ })).toBeNull();
  });

  it("opens the people of the position, each on the template of the position until HR picks another", async () => {
    render(<Kept start={{ ...NO_CHOICES, kpiPositionChoices: { "Software Engineer": KPI_A } }} />);
    const user = userEvent.setup();
    await user.click(open());

    const own = () => card("Software Engineer").getByRole("combobox", { name: "KPI goal template for Jun Cruz" });
    expect(own()).toHaveTextContent("Use the position's template");
    await pick(user, own(), "Engineer goals (new) · v1");

    expect(card("Software Engineer").getByText("1 reviewee customized")).toBeTruthy();

    await pick(user, own(), "Use the position's template");
    expect(card("Software Engineer").queryByText(/customized/)).toBeNull();
  });

  it("says how many are customized and shows them on View overrides, and keeps them when the position changes", async () => {
    render(<Kept start={{ ...NO_CHOICES, kpiPositionChoices: { "Software Engineer": KPI_A }, kpiChoices: { [IGING]: KPI_B } }} />);
    const user = userEvent.setup();

    await user.click(card("Software Engineer").getByRole("button", { name: "View overrides" }));
    const own = () => card("Software Engineer").getByRole("combobox", { name: "KPI goal template for Iging DotTech" });
    expect(own()).toHaveTextContent("Engineer goals (new) · v1");

    await pick(user, goals("Software Engineer"), "Engineer goals (new) · v1");
    // The personal choice stays. It no longer differs from the position, so it is not counted.
    expect(own()).toHaveTextContent("Engineer goals (new) · v1");
    expect(card("Software Engineer").queryByText(/customized/)).toBeNull();
  });
});

describe("CycleTemplatesStep, behavioral templates of a position", () => {
  it("asks each position for its own, and takes nothing from another", async () => {
    const onChange = renderStep({ choices: { ...NO_CHOICES, behavioralPositionChoices: { "Software Engineer": BEH_1 } } });

    expect(behavior("Software Engineer")).toHaveTextContent("Quarterly review · v1");
    expect(behavior("No position")).toHaveTextContent("Select template");
    await pick(userEvent.setup(), behavior("No position"), "Peer feedback · v3");

    expect(onChange).toHaveBeenCalledWith({
      ...NO_CHOICES,
      behavioralPositionChoices: { "Software Engineer": BEH_1, "": BEH_2 },
    });
  });

  it("previews the chosen behavioral template", () => {
    renderStep({ choices: { ...NO_CHOICES, behavioralPositionChoices: { "Software Engineer": BEH_2 } } });

    expect(card("Software Engineer").getByRole("link", { name: /Preview Template.*behavioral/i })).toHaveAttribute(
      "href",
      `/reviews/templates/behavioral-assessment-template/${BEH_2}`,
    );
  });

  it("says no behavioral template is published when the company has none", () => {
    renderStep({ behavioralTemplates: [] });

    expect(screen.getByText("No behavioral template is published yet. Publish one first.")).toBeTruthy();
    expect(behavior("Software Engineer")).toHaveAttribute("data-disabled");
  });
});

describe("a component that the cycle leaves out", () => {
  it("asks for no KPI goal template", () => {
    renderStep({ usesGoals: false });

    expect(screen.queryByRole("combobox", { name: /Goals Performance Template/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Customize/ })).toBeNull();
    expect(behavior("Software Engineer")).toBeTruthy();
  });

  it("asks for no behavioral template", () => {
    renderStep({ usesBehavioral: false, behavioralTemplates: [] });

    expect(screen.queryByRole("combobox", { name: /Behavioral Performance Template/ })).toBeNull();
    expect(screen.queryByText(/No behavioral template is published/)).toBeNull();
  });

  it("asks for a component first when there is none", () => {
    renderStep({ usesGoals: false, usesBehavioral: false });

    expect(screen.getByText("Choose a component first.")).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });
});
