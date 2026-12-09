import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterBar } from "@/components/molecules/filter-bar";
import { ListingToolbar } from "@/components/molecules/listing-toolbar";
import { FilteredTable } from "@/components/organisms/filtered-table";
import { WorkspaceLayout } from "@/layouts/workspace-layout";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ replace: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("next/image", () => ({ default: () => null }));

// Every search bar of the app says the same word (user, 2026-12-09). Its name for assistive technology stays specific.
describe("the search bars", () => {
  it("say Search in the shared toolbar, the filter bar, and the filtered table, whatever their labels", () => {
    render(
      <>
        <ListingToolbar searchLabel="Search templates" searchValue="" onSearchChange={vi.fn()} />
        <FilterBar searchLabel="Search employees" searchValue="" onSearchChange={vi.fn()} filters={[]} />
        <FilteredTable caption="People" rows={["Ana"]} columns={[{ id: "name", heading: "Name", renderCell: (row: string) => row }]} getRowId={(row) => row} searchText={(row) => row} filters={[]} emptyMessage="None" noMatchMessage="None match" />
      </>,
    );

    for (const box of screen.getAllByRole("searchbox")) expect(box).toHaveAttribute("placeholder", "Search");
    expect(screen.getByRole("searchbox", { name: "Search templates" })).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Search employees" })).toBeTruthy();
  });

  it("say Search in the menu of the sidebar too", () => {
    render(
      <WorkspaceLayout role="hr" accountName="Sam Reyes" firstName="Sam">
        <p>Page</p>
      </WorkspaceLayout>,
    );

    expect(screen.getByRole("searchbox", { name: "Search menu" })).toHaveAttribute("placeholder", "Search");
  });
});
