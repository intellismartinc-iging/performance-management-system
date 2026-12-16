import { render } from "@testing-library/react";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { WORKSPACE_NAVIGATION, type WorkspaceNavigationItem } from "@/constants/workspace-navigation";
import { WorkspaceLayout } from "@/layouts/workspace-layout";

// An icon is drawn as a mask, so a missing file leaves no broken picture: it is simply not there.
// The names are built from parts in places, so a search for the file name does not find its use.

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname }));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
// The mask address is read from the name, because jsdom keeps no `mask-image` style.
vi.mock("@/components/atoms/mask-icon", () => ({
  MaskIcon: ({ file }: { file: string }) => <span data-file={file} />,
}));

const root = join(__dirname, "../..");
const exists = (file: string) => existsSync(join(root, "public/icons", `${file}.svg`));

/** Every icon name that a source file writes as text. */
function writtenNames(): string[] {
  return readdirSync(join(root, "src"), { recursive: true, encoding: "utf8" })
    .filter((path) => /\.(tsx?|css)$/.test(path))
    .flatMap((path) => {
      const source = readFileSync(join(root, "src", path), "utf8");
      const props = source.includes("<MaskIcon") ? [...source.matchAll(/<MaskIcon[^>]*?\sfile="([^"]+)"/g)] : [];
      const addresses = [...source.matchAll(/\/icons\/([a-z0-9/-]+)\.svg/g)];
      return [...props, ...addresses].map((match) => match[1]!);
    });
}

const menuNames = (items: readonly WorkspaceNavigationItem[]): string[] =>
  items.flatMap((item) => [...(item.icon ? [`navigation/${item.icon}`] : []), ...menuNames(item.children ?? [])]);

describe("the icon files", () => {
  it("has a file for every icon name written in the source and in the menus", () => {
    const names = [...writtenNames(), ...Object.values(WORKSPACE_NAVIGATION).flatMap(menuNames)];

    expect(names.length).toBeGreaterThan(5);
    expect(names.filter((name) => !exists(name))).toEqual([]);
  });

  // The sidebar builds some names as it draws: open and closed groups.
  it.each(["/", "/reviews", "/reviews/templates/kpi-goal-template"])("has a file for every icon the sidebar draws on %s", (pathname) => {
    usePathname.mockReturnValue(pathname);
    const { container } = render(
      <WorkspaceLayout role="hr" companyName="Mayon Consolidated Inc." accountName="Sam Reyes" firstName="Sam">
        <p>Page content</p>
      </WorkspaceLayout>,
    );
    const drawn = [...container.querySelectorAll<HTMLElement>("[data-file]")].map((icon) => icon.dataset.file!);

    expect(drawn.length).toBeGreaterThan(3);
    expect(drawn.filter((name) => !exists(name))).toEqual([]);
  });
});
