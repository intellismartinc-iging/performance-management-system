import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PeerAssignmentDialog, type PeerSetup } from "@/features/review-cycles/components/peer-assignment-dialog";
import { peerSetup } from "./peer-setup";

/** The dialog over choices that keep what it reports, as the draft of the wizard does. */
function Harness(props: Partial<PeerSetup>) {
  const [choices, setChoices] = useState(props.choices ?? {});
  return <PeerAssignmentDialog peers={peerSetup({ ...props, choices, onChange: setChoices })} />;
}

async function open(props: Partial<PeerSetup> = {}) {
  const user = userEvent.setup();
  render(<Harness {...props} />);
  await user.click(screen.getByRole("button", { name: "Assign Peers per Employee" }));
  await screen.findByRole("dialog");
  return user;
}

const card = (name: string) => within(screen.getByRole("region", { name }));
const cards = () => screen.queryAllByRole("region").map((one) => one.getAttribute("aria-label"));
const search = () => screen.getByRole("searchbox", { name: "Search reviewees" });
const panelSearch = (name: string) => card(name).queryByRole("searchbox", { name: `Search people for ${name}` });
const assign = (peer: string, reviewee: string) => screen.queryByRole("button", { name: `Assign ${peer} as a peer of ${reviewee}` });
const remove = (peer: string, reviewee: string) => screen.getByRole("button", { name: `Remove ${peer} as a peer of ${reviewee}` });

describe("the dialog Assign Peers per Employee", () => {
  it("says the quota, and puts the focus on its search", async () => {
    await open();

    const dialog = screen.getByRole("dialog", { name: "Assign Peers per Employee" });
    expect(dialog.textContent).toContain("Default target quota is 3 peers per employee.");
    await waitFor(() => expect(document.activeElement).toBe(search()));
  });

  it("asks for the minimum when there is no quota", async () => {
    await open({ minimum: "" });

    expect(screen.getByRole("dialog").textContent).toContain("Set the anonymity minimum to see the target quota.");
  });

  it("has a card for each reviewee, with the position, the department, and the count", async () => {
    await open({ participantIds: ["iging", "maria", "leo"], choices: { maria: ["juan"], leo: ["juan", "ana", "maria"] } });

    expect(cards()).toEqual(["Iging DotTech", "Maria Santos", "Leo Tan"]);
    expect(card("Iging DotTech").getByText("Software Engineer • Engineering")).toBeTruthy();
    expect(card("Leo Tan").getByText("No position • Sales")).toBeTruthy();
    expect(card("Iging DotTech").getByText("0 Assigned (Pending)")).toBeTruthy();
    expect(card("Maria Santos").getByText("1 Assigned")).toBeTruthy();
    expect(card("Leo Tan").getByText("3 Assigned")).toBeTruthy();
  });

  it("finds reviewees by name, and Clear Filters shows all again", async () => {
    const user = await open();

    await user.type(search(), "maria");
    expect(cards()).toEqual(["Maria Santos"]);
    await user.click(screen.getByRole("button", { name: "Clear Filters" }));

    expect(cards()).toEqual(["Iging DotTech", "Maria Santos"]);
  });

  it("filters the reviewees by department", async () => {
    const user = await open();

    await user.click(screen.getByRole("combobox", { name: "Department" }));
    await user.click(await screen.findByRole("option", { name: "Design" }));

    expect(cards()).toEqual(["Maria Santos"]);
    expect(screen.getByRole("combobox", { name: "Position" })).toBeTruthy();
  });

  it("says when no reviewee matches", async () => {
    const user = await open();

    await user.type(search(), "nobody");

    expect(screen.getByText("No reviewees match your filters.")).toBeTruthy();
  });

  it("opens the panel of one card at a time", async () => {
    const user = await open();

    expect(card("Iging DotTech").getByText("No peers assigned yet. Select peers manually or use auto-assign.")).toBeTruthy();
    await user.click(card("Iging DotTech").getByRole("button", { name: "Assign Peers" }));
    expect(panelSearch("Iging DotTech")).not.toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(panelSearch("Iging DotTech")));
    await user.click(card("Maria Santos").getByRole("button", { name: "Assign Peers" }));

    expect(panelSearch("Iging DotTech")).toBeNull();
    expect(panelSearch("Maria Santos")).not.toBeNull();
  });

  it("moves an assigned person from the list into the chips, and stays on the search of the panel", async () => {
    const user = await open();
    await user.click(card("Iging DotTech").getByRole("button", { name: "Assign Peers" }));

    await user.click(assign("Juan Cruz", "Iging DotTech")!);

    expect(assign("Juan Cruz", "Iging DotTech")).toBeNull();
    expect(remove("Juan Cruz", "Iging DotTech")).toBeTruthy();
    expect(card("Iging DotTech").getByText("1 Assigned")).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(panelSearch("Iging DotTech")));
  });

  it("searches the people of the panel by name, department, and position", async () => {
    const user = await open();
    await user.click(card("Iging DotTech").getByRole("button", { name: "Assign Peers" }));

    await user.type(panelSearch("Iging DotTech")!, "design");

    expect(assign("Maria Santos", "Iging DotTech")).not.toBeNull();
    expect(assign("Juan Cruz", "Iging DotTech")).toBeNull();
    await user.type(panelSearch("Iging DotTech")!, "zzz");
    expect(card("Iging DotTech").getByText("No one matches your search.")).toBeTruthy();
  });

  it("leaves the person, their manager, and HR administrators out of the list", async () => {
    const user = await open();

    await user.click(card("Iging DotTech").getByRole("button", { name: "Assign Peers" }));

    for (const name of ["Iging DotTech", "Ramon Reyes", "Lebron James"]) expect(assign(name, "Iging DotTech")).toBeNull();
  });

  it("removes a peer, and gives the focus to the button that adds one", async () => {
    const user = await open({ choices: { iging: ["juan"] } });

    await user.click(remove("Juan Cruz", "Iging DotTech"));

    expect(card("Iging DotTech").getByText("0 Assigned (Pending)")).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(card("Iging DotTech").getByRole("button", { name: "Assign Peers" })));
  });

  it("shows a chosen person who cannot be a peer, so HR can remove them", async () => {
    const user = await open({ choices: { iging: ["boss"] } });

    expect(card("Iging DotTech").getByText("(cannot be a peer)")).toBeTruthy();
    await user.click(remove("Ramon Reyes", "Iging DotTech"));

    expect(card("Iging DotTech").queryByText("(cannot be a peer)")).toBeNull();
  });

  it("assigns no more than the most peers that a participant can hold", async () => {
    const extra = Array.from({ length: 20 }, (_, index) => ({ ...peerSetup().employees[2]!, employeeId: `x${index}`, name: `Extra ${index}` }));
    const user = await open({ employees: [...peerSetup().employees, ...extra], choices: { iging: extra.map((one) => one.employeeId) } });

    await user.click(card("Iging DotTech").getByRole("button", { name: "Add Peer" }));

    expect(assign("Juan Cruz", "Iging DotTech")).toBeDisabled();
    expect(card("Iging DotTech").getByText("A reviewee can have at most 20 peers.")).toBeTruthy();
  });

  it.each(["{Escape}", "Close"])("closes with %s, and returns the focus to its button", async (how) => {
    const user = await open();

    if (how === "Close") await user.click(screen.getByRole("button", { name: "Close" }));
    else await user.keyboard(how);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Assign Peers per Employee" }));
  });
});
