import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DashboardFilter } from "@/features/dashboard/components/dashboard-filter";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const draw = () => render(<DashboardFilter selection={{ preset: "quarter", from: "2026-10-01", to: "2026-12-31" }} today="2026-12-10" />);

describe("DashboardFilter", () => {
  beforeEach(() => {
    replace.mockClear();
    window.history.replaceState(null, "", "/");
  });

  it("is the one filter of the page, and shows the chosen item only", () => {
    draw();

    expect(screen.getAllByRole("combobox")).toHaveLength(1);
    expect(screen.getByRole("combobox", { name: "Period" })).toHaveTextContent(/^This Quarter(▼)?$/);
  });

  it("offers the four periods and puts the choice in the address", async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole("combobox", { name: "Period" }));
    // The list opens a moment after the click.
    const options = await screen.findAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["This Month", "This Quarter", "This Year", "Custom Range"]);
    await user.click(await screen.findByRole("option", { name: "This Month" }));

    expect(replace).toHaveBeenCalledWith("/?period=month", { scroll: false });
  });

  it("asks for the days of a custom range before it changes the page", async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole("combobox", { name: "Period" }));
    await user.click(await screen.findByRole("option", { name: "Custom Range" }));

    expect(screen.getByRole("button", { name: /Date range/ })).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  const address = () => window.location.pathname + window.location.search;

  it("writes the shown period into an address that does not name it, without loading the page again", () => {
    draw();

    expect(address()).toBe("/?period=quarter");
    expect(replace).not.toHaveBeenCalled();
  });

  it("corrects an address that asks for a period it cannot read", () => {
    window.history.replaceState(null, "", "/?period=decade");

    draw();

    expect(address()).toBe("/?period=quarter");
  });

  it("leaves an address that already says it, and the address of another page", () => {
    window.history.replaceState(null, "", "/?period=quarter");
    const write = vi.spyOn(window.history, "replaceState");
    draw();
    expect(write).not.toHaveBeenCalled();

    window.history.pushState(null, "", "/reviews");
    write.mockClear();
    draw();
    expect(write).not.toHaveBeenCalled();
    write.mockRestore();
  });
});
