import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BackButton, BackLink, BackLinkPlaceholder } from "@/components/molecules/back-link";
import { ListingPageTemplate } from "@/components/templates/listing-page-template";
import { LeaveGuardProvider } from "@/components/molecules/guarded-link";

describe("BackLink", () => {
  it("is a link with the words and a chevron, in the link color at touch height", () => {
    const { container } = render(<BackLink href="/reviews" label="Back to Reviews" />);
    const link = screen.getByRole("link", { name: "Back to Reviews" });

    expect(link).toHaveAttribute("href", "/reviews");
    expect(link).toHaveAttribute("data-slot", "back-link");
    expect(link).toHaveClass("text-primary", "text-pms-label", "min-h-pms-touch", "w-fit");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("svg")).toHaveClass("size-4");
  });

  // The words in the link color are about 4.4 to 1 on the muted fill, computed by hand, so the hover darkens the words and moves the arrow instead.
  it("answers a hover and a press without an underline or a fill", () => {
    const { container } = render(<BackLink href="/reviews" label="Back to Reviews" />);
    const link = screen.getByRole("link");

    expect(link).toHaveClass("hover:brightness-90", "active:brightness-75");
    expect(link.className).not.toMatch(/underline|hover:bg-/);
    expect(container.querySelector("svg")).toHaveClass("group-hover/back:-translate-x-0.5", "motion-reduce:transition-none");
  });

  it("passes the other props to the link, so a caller keeps its own click and prefetch", () => {
    const onClick = vi.fn();
    render(<BackLink href="/pip" label="Back to PIP" prefetch={false} onClick={onClick} />);

    fireEvent.click(screen.getByRole("link", { name: "Back to PIP" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("waits for the question of a form with unsaved work", () => {
    const guard = vi.fn(() => true);
    render(
      <LeaveGuardProvider value={guard}>
        <BackLink href="/202-files" label="Back to 202 Files" />
      </LeaveGuardProvider>,
    );

    const notPrevented = fireEvent.click(screen.getByRole("link", { name: "Back to 202 Files" }));

    expect(guard).toHaveBeenCalledWith("/202-files");
    expect(notPrevented).toBe(false);
  });

  it("stands over the heading of a listing page that has a way back, in one box with it", () => {
    render(
      <ListingPageTemplate title="Results" back={{ href: "/reviews", label: "Back to Reviews" }}>
        <p>Rows</p>
      </ListingPageTemplate>,
    );
    const back = screen.getByRole("link", { name: "Back to Reviews" });
    const heading = screen.getByRole("heading", { level: 1, name: "Results" });

    expect(back).toHaveAttribute("href", "/reviews");
    expect(back.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(back.parentElement).toContainElement(heading);
  });

  it("is not drawn by a listing page that has none", () => {
    render(
      <ListingPageTemplate title="Employees">
        <p>Rows</p>
      </ListingPageTemplate>,
    );

    expect(screen.queryByRole("link")).toBeNull();
  });

  it("has a button with the same look, for a way back that stays on the page", () => {
    const onClick = vi.fn();
    render(<BackButton label="Back to Builder" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "Back to Builder" }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("button")).toHaveClass("text-primary", "min-h-pms-touch", "hover:brightness-90");
  });

  it("has a placeholder for a loading state: the same words and box, and nowhere to go", () => {
    const { container } = render(<BackLinkPlaceholder label="Back to Goals" />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveAttribute("data-slot", "back-link");
    expect(container.firstElementChild).toHaveClass("text-primary", "min-h-pms-touch");
    expect(container).toHaveTextContent("Back to Goals");
  });
});
