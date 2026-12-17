import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ListingPagination } from "@/components/molecules/listing-pagination";

const shown = vi.fn();

function Harness() {
  const [page, setPage] = useState(1);
  return (
    <div data-slot="pinned-body" data-testid="body">
      <div data-page-anchor data-testid="anchor">
        <ListingPagination page={page} pageSize={10} pageSizes={[10]} totalRows={25} onPageChange={setPage} onPageSizeChange={vi.fn()} />
      </div>
    </div>
  );
}

beforeEach(() => {
  shown.mockReset();
  // jsdom has no scrollIntoView.
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    shown(this.getAttribute("data-testid"));
  };
});

describe("a pager in the middle of a long page", () => {
  it("shows the top of its anchor on a page change, and leaves the body where it is", async () => {
    render(<Harness />);
    screen.getByTestId("body").scrollTop = 300;

    await userEvent.setup().click(screen.getByRole("button", { name: "Next page" }));

    expect(shown).toHaveBeenCalledWith("anchor");
    expect(screen.getByTestId("body").scrollTop).toBe(300);
  });

  it("moves nothing when it is first drawn", () => {
    render(<Harness />);

    expect(shown).not.toHaveBeenCalled();
  });
});
