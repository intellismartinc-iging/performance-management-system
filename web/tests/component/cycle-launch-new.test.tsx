import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LaunchNewCycle } from "@/features/review-cycles/components/cycle-launch-new";

// A dialog that closes with an animation keeps its button on the screen for a moment. jsdom has no
// animation, so this stand-in keeps the button to stand for that moment.
vi.mock("@/components/molecules/confirmation-dialog", () => ({
  ConfirmationDialog: ({ onConfirm }: { onConfirm: () => void }) => (
    <button type="button" onClick={onConfirm}>
      Yes
    </button>
  ),
}));

describe("LaunchNewCycle", () => {
  it("launches once for one question, so a second click cannot save the cycle twice", () => {
    const onConfirm = vi.fn();
    render(
      <LaunchNewCycle cycleName="CY2027-Q1" participantCount={1} isPending={false} onAsk={() => true} onConfirm={onConfirm}>
        <span />
      </LaunchNewCycle>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Launch Cycle" }));

    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
