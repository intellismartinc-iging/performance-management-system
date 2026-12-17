import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReviewCycleDetailDto } from "@pms/shared-types";
import { CycleVisibilityFields } from "@/features/review-cycles/components/cycle-moved-fields";
import { CycleResultsTab } from "@/features/review-cycles/components/cycle-results-tab";
import { newCycleDraft } from "@/features/review-cycles/services/cycle-draft";

describe("result visibility in the wizard (Cyc-001)", () => {
  it("edits one stage cell and keeps HR checked and read only", async () => {
    const onChange = vi.fn();
    expect(newCycleDraft()).toMatchObject({ employeeVisible: true, managerVisible: true });
    render(<CycleVisibilityFields values={newCycleDraft()} onChange={onChange} />);

    const group = within(screen.getByRole("group", { name: "Assessment Visibility" }));
    await userEvent.setup().click(group.getByRole("checkbox", { name: "Manager, Self-Assessment" }));

    expect(group.getByRole("checkbox", { name: "Employee, Self-Assessment" })).toBeChecked();
    expect(group.getByRole("checkbox", { name: "HR Manager, Self-Assessment" })).toBeChecked();
    expect(group.getByRole("checkbox", { name: "HR Manager, Self-Assessment" })).toHaveAttribute("aria-disabled", "true");
    expect(group.queryByRole("rowheader", { name: "Peer Assessment" })).toBeNull();
    expect(onChange).toHaveBeenCalledWith({ stageVisibility: expect.arrayContaining([
      { perspective: "self", employeeVisible: true, managerVisible: false },
      { perspective: "manager", employeeVisible: true, managerVisible: true },
    ]) });
  });

  it("keeps the column words whole on a phone, and scrolls the matrix by keyboard when they do not fit", () => {
    render(<CycleVisibilityFields values={newCycleDraft()} onChange={vi.fn()} />);

    const region = screen.getByRole("region", { name: "Visibility and permissions matrix" });
    expect(region).toHaveAttribute("tabindex", "0");
    for (const header of within(region).getAllByRole("columnheader")) expect(header).not.toHaveClass("wrap-anywhere");
  });

  it("lists the configured optional stages and previews the saved matrix at release", async () => {
    const onRelease = vi.fn();
    const stageVisibility = [
      { perspective: "self", employeeVisible: false, managerVisible: true },
      { perspective: "peer", employeeVisible: true, managerVisible: false },
      { perspective: "upward", employeeVisible: true, managerVisible: false },
    ] as const;
    const cycle = {
      cycleId: "c", state: "completed", finalizedAt: "2026-11-26T00:00:00.000Z", releasedAt: null,
      stages: stageVisibility.map(({ perspective }, sortOrder) => ({ perspective, sortOrder })),
      stageVisibility: [...stageVisibility], employeeVisible: false, managerVisible: false,
    } as ReviewCycleDetailDto;
    render(<CycleResultsTab cycle={cycle} results={[]} isPending={false} onFinalize={vi.fn()} onRelease={onRelease} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Release Results" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByRole("checkbox", { name: "Employee, Self-Assessment" })).not.toBeChecked();
    expect(dialog.getByRole("checkbox", { name: "Employee, Peer Assessment" })).toBeChecked();
    expect(dialog.getByRole("checkbox", { name: "Manager, Upward Assessment" })).toHaveAttribute("aria-disabled", "true");
    expect(dialog.queryByRole("switch", { name: /earlier stages/ })).toBeNull();
    await user.click(dialog.getByRole("button", { name: "Release Results" }));
    expect(onRelease).toHaveBeenCalledWith({});
  });

  it("lets later reviewers read earlier answers on a new cycle, and HR can turn that off (D5)", async () => {
    const onChange = vi.fn();
    expect(newCycleDraft()).toMatchObject({ earlierAnswersVisible: true });
    render(<CycleVisibilityFields values={newCycleDraft()} onChange={onChange} />);

    const earlier = screen.getByRole("switch", { name: "Reviewers read the answers of earlier stages" });
    expect(earlier).toBeChecked();
    await userEvent.setup().click(earlier);

    expect(onChange).toHaveBeenCalledWith({ earlierAnswersVisible: false });
  });

  it("does not offer that choice at the release: it is about the running cycle (D5)", () => {
    const cycle = { cycleId: "c", state: "completed", finalizedAt: "2026-11-26T00:00:00.000Z", releasedAt: null, employeeVisible: true, managerVisible: true, earlierAnswersVisible: true };
    render(<CycleResultsTab cycle={cycle as ReviewCycleDetailDto} results={[]} isPending={false} onFinalize={vi.fn()} onRelease={vi.fn()} />);

    expect(screen.getByRole("checkbox", { name: "Managers read the results of their team" })).toBeTruthy();
    expect(screen.queryByRole("switch", { name: "Reviewers read the answers of earlier stages" })).toBeNull();
  });

  it("starts a release from the choice of the cycle", async () => {
    const onRelease = vi.fn();
    const user = userEvent.setup();
    const cycle = { cycleId: "c", state: "completed", finalizedAt: "2026-11-26T00:00:00.000Z", releasedAt: null, employeeVisible: false, managerVisible: true };
    render(<CycleResultsTab cycle={cycle as ReviewCycleDetailDto} results={[]} isPending={false} onFinalize={vi.fn()} onRelease={onRelease} />);

    expect(screen.getByRole("checkbox", { name: "Employees read their own result" })).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Release Results" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Release Results" }));

    expect(onRelease).toHaveBeenCalledWith({ employeeVisible: false, managerVisible: true });
  });
});
