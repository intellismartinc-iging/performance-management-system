import { render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { HistoryPanel } from "@/components/organisms/history-panel";
import { FormPageTemplate } from "@/components/templates/form-page-template";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { PageFrame } from "@/components/templates/page-frame";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { FilesPageFrame } from "@/features/employee-files/components/files-page-frame";
import { StaffPlanList } from "@/features/pip/components/staff-plan-list";

import { ReviewFrame } from "@/app/(workspace)/reviews/[assignment-id]/review-frame";

const source = (path: string) => readFileSync(join(__dirname, "../../src", path), "utf8").replaceAll("\r\n", "\n");
const allSources = () =>
  readdirSync(join(__dirname, "../../src"), { recursive: true, encoding: "utf8" }).filter((path) => /\.tsx?$/.test(path));

const motion = source("styles/motion.css");

describe("reduced motion", () => {
  // tw-animate-css reads these in its keyframes. Reset, a menu or dialog only fades.
  it("drops the slide, zoom, and turn of the overlays, outside any layer so that it wins", () => {
    const block = /^@media \(prefers-reduced-motion: reduce\) \{\n {2}\* \{\n([\s\S]*?)\n {2}\}\n\}/m.exec(motion)?.[1] ?? "";

    for (const phase of ["enter", "exit"]) {
      for (const part of ["translate-x", "translate-y", "scale", "rotate"]) {
        expect(block).toContain(`--tw-${phase}-${part}: initial;`);
      }
    }
    expect(block).not.toContain("opacity");
  });

  it.each(["components/ui/accordion.tsx", "layouts/workspace-sidebar.tsx"])("stops the panel of %s from moving", (path) => {
    expect(source(path)).toContain("motion-reduce:animate-none");
  });

  it("keeps a toast from sliding", () => {
    const toast = source("components/ui/toast.tsx");

    expect(toast).toContain("motion-reduce:data-starting-style:translate-y-0");
    expect(toast).toContain("motion-reduce:lg:data-ending-style:translate-y-0");
  });
});

describe("content taking its place", () => {
  // Opacity only: a transform would make the box the frame of a fixed child.
  it("fades the children of a page box, never its header or a waiting skeleton", () => {
    expect(motion).toMatch(/@keyframes pms-fade-reveal \{\n {2}from \{\n {4}opacity: 0;\n {2}\}\n\}/);
    expect(motion).toMatch(
      /@utility fade-reveal \{\n {2}& > :where\(:not\(\.skeleton-reveal, header, \[data-slot="record-header"\], \[data-slot="back-link"\]\)\) \{\n {4}animation: pms-fade-reveal var\(--pms-motion-tooltip\) var\(--ease-pms-enter\);/,
    );
  });

  const revealed = (container: HTMLElement) => [...container.querySelectorAll(".fade-reveal")];

  it.each([false, true])("marks the body of a listing page, and not the header (tabs: %s)", (hasTabs) => {
    const { container } = render(
      <ListingPageTemplate title="Employees" hasTabs={hasTabs}>
        <p>Rows</p>
      </ListingPageTemplate>,
    );

    expect(revealed(container)).toHaveLength(1);
    expect(screen.getByText("Rows").parentElement).toHaveClass("fade-reveal");
    expect(revealed(container)[0]!.querySelector("header")).toBeNull();
  });

  it("marks the body of a form page", () => {
    const { container } = render(
      <FormPageTemplate title="New template" actions={<button type="button">Save</button>}>
        <p>Fields</p>
      </FormPageTemplate>,
    );

    expect(revealed(container)).toHaveLength(1);
    expect(screen.getByText("Fields").parentElement).toHaveClass("fade-reveal");
  });

  it.each([
    ["a detail page", PageFrame],
    ["a 202 file page", FilesPageFrame],
    ["a review", ReviewFrame],
  ])("marks the box of %s", (_name, Frame) => {
    render(
      <Frame>
        <p>Record</p>
      </Frame>,
    );

    expect(screen.getByText("Record").parentElement).toHaveClass("fade-reveal");
  });

  // The pages that stand in no frame draw their own box.
  it.each([
    "features/pip/components/pip-form-page.tsx",
    "features/pip/components/plan-record.tsx",
    "features/review-templates/components/behavioral-template-details-view.tsx",
    "features/review-templates/components/behavioral-template-editor.tsx",
    "features/review-templates/components/behavioral-template-preview.tsx",
    "features/review-templates/components/kpi-goal-template-editor.tsx",
    "features/review-cycles/components/cycle-wizard.tsx",
  ])("marks the box of %s", (path) => {
    expect(source(path)).toContain("fade-reveal");
  });

  it("fades a chart tooltip in as it turns on", () => {
    // jsdom has no layout: without a size the chart container draws nothing.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 320, 200));
    const { container } = render(
      <ChartContainer config={{ done: { label: "Done" } }}>
        <ChartTooltipContent active payload={[{ name: "done", dataKey: "value", value: 3, graphicalItemId: "done", payload: {} }]} />
      </ChartContainer>,
    );

    expect(container.querySelector(".animate-in")).toHaveClass("fade-in-0", "[--tw-animation-duration:var(--pms-motion-tooltip)]");
  });

  it("slides the history panel in from its side", () => {
    render(<HistoryPanel id="history" title="Record History" groups={[]} open onClose={() => {}} triggerRef={{ current: null }} />);

    expect(screen.getByRole("complementary", { name: "Record History" })).toHaveClass(
      "animate-in",
      "fade-in-0",
      "slide-in-from-right-2",
      "duration-(--pms-motion-disclosure)",
    );
  });
});

describe("small touches", () => {
  it("counts up the PIP summary cards and lifts them as the dashboard does", () => {
    render(<StaffPlanList plans={[]} names={new Map()} />);
    const terms = screen.getAllByRole("term");

    expect(terms).toHaveLength(4);
    for (const term of terms) {
      expect(term.closest('[data-slot="card"]')).toHaveClass("hover:ring-primary", "transition-shadow");
      expect(term.nextElementSibling!.querySelector(".count-up")).not.toBeNull();
    }
  });

  it("eases the border of a stage card that opens a review", () => {
    expect(source("features/review-cycles/components/review-assessment-header.tsx")).toContain(
      "${cardClass} transition-colors duration-(--pms-motion-feedback) hover:border-primary",
    );
  });

  // Every property that moves is named: `all` also animates what nobody meant to.
  it("animates no unnamed property", () => {
    expect(allSources().filter((path) => source(path).includes("transition-all"))).toEqual([]);
  });
});
