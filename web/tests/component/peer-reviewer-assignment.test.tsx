import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PeerReviewerAssignment } from "@/features/review-cycles/components/peer-reviewer-assignment";
import { peerSetup } from "./peer-setup";

const THREE = ["juan", "ana", "leo"];
const renderBlock = (change: Parameters<typeof peerSetup>[0] = {}, minimumError?: string) => {
  const peers = peerSetup(change);
  render(<PeerReviewerAssignment peers={peers} minimumError={minimumError} />);
  return peers;
};
const summary = () => screen.getByRole("status").textContent;
const autoAssign = () => screen.getByRole("button", { name: "Auto-assign random peers" });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the peer reviewer block", () => {
  it("says for how many reviewees peers are asked", () => {
    renderBlock();

    expect(screen.getByRole("heading", { name: "Peer Reviewer Assignment" })).toBeTruthy();
    expect(screen.getByText("Assign specific peer reviewers to each of the 2 selected reviewees from Step 2.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Assign Peers per Employee" })).toBeEnabled();
  });

  it.each([
    [{}, "0 of 2 reviewees configured (2 pending assignment)"],
    [{ iging: THREE }, "1 of 2 reviewees configured (1 pending assignment)"],
    [{ iging: THREE, maria: THREE }, "2 of 2 reviewees configured"],
    [{ iging: [...THREE, "boss"], maria: THREE }, "1 of 2 reviewees configured (1 pending assignment)"],
  ])("counts the configured reviewees of %j", (choices, words) => {
    renderBlock({ choices });

    expect(summary()).toBe(words);
  });

  it("shows the initials of the configured reviewees, the first four only", () => {
    const participantIds = ["iging", "maria", "juan", "ana", "leo"];
    const choices = Object.fromEntries(participantIds.map((id) => [id, ["hr", id === "iging" ? "juan" : "boss"]]));
    renderBlock({ participantIds, barredIds: [], minimum: "2", choices });

    for (const initials of ["ID", "MS", "JC", "AL", "+1"]) expect(screen.getByText(initials)).toBeTruthy();
    expect(screen.queryByText("LT")).toBeNull();
  });

  it("asks for the minimum before it counts anyone as configured", () => {
    renderBlock({ minimum: "1", choices: { iging: THREE } });

    expect(summary()).toBe("Set the anonymity minimum to count the configured reviewees.");
    expect(autoAssign()).toBeDisabled();
  });

  it("asks for reviewees when step 2 has none", () => {
    renderBlock({ participantIds: [] });

    expect(screen.getByText("Select reviewees in Step 2 first.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Assign Peers per Employee" })).toBeDisabled();
    expect(autoAssign()).toBeDisabled();
  });

  it("fills every reviewee to the quota with people who can be their peer", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const peers = renderBlock({ choices: { iging: ["juan"] } });

    await userEvent.setup().click(autoAssign());

    expect(peers.onChange).toHaveBeenCalledWith({ iging: ["juan", "maria", "ana"], maria: ["iging", "juan", "ana"] });
  });

  it("holds the anonymity minimum, with why it is refused", async () => {
    const peers = renderBlock({ minimum: "" }, "Set the anonymity minimum.");
    const field = screen.getByLabelText("Anonymity Minimum");

    await userEvent.setup().type(field, "4");

    expect(peers.onMinimumChange).toHaveBeenCalledWith("4");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Set the anonymity minimum.")).toBeTruthy();
  });
});
