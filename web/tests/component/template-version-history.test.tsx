import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BehavioralTemplatePage from "@/app/(workspace)/reviews/templates/behavioral-assessment-template/[template-id]/page";
import { parseTemplateVersion } from "@/features/review-templates/services/template-version";
import { getBehavioralTemplate, getBehavioralTemplateVersions } from "@/features/review-templates/services/behavioral-template-reader";

vi.mock("@/features/review-templates/services/behavioral-template-reader", () => ({
  getBehavioralTemplate: vi.fn(),
  getBehavioralTemplateVersions: vi.fn(),
}));
vi.mock("@/features/review-templates/services/manage-behavioral-template", () => ({
  publishBehavioralTemplate: vi.fn(),
  saveBehavioralTemplateEdits: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), notFound: vi.fn() }));

const ID = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
const versions = [
  { version: 2, publishedAt: "2026-12-13T16:30:00.000Z", publishedByName: "Current publisher", isCurrent: true },
  { version: 1, publishedAt: "2026-12-13T15:59:00.000Z", publishedByName: null, isCurrent: false },
];

describe("parseTemplateVersion", () => {
  it.each([
    ["2", 2],
    ["0", undefined],
    ["1.5", undefined],
    ["abc", undefined],
    [undefined, undefined],
  ])("reads the version %s of the address as %s", (raw, expected) => {
    expect(parseTemplateVersion(raw)).toBe(expected);
  });
});

describe("Behavioral template history", () => {
  const tree = {
    template: {
      templateId: ID, company: "Acme", name: "Quarterly", description: null, category: "general_performance", reviewType: "self",
      status: "published", currentVersion: 2, publishedBy: null, publishedAt: null,
      createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-05T00:00:00.000Z",
    },
    version: null, sections: [], questions: [], options: [],
  };

  async function pageContent(version?: string) {
    const page = BehavioralTemplatePage({ params: Promise.resolve({ "template-id": ID }), searchParams: Promise.resolve({ version }) });
    const record = page.props.children;
    return <>{await record.type(record.props)}</>;
  }

  async function renderPage(version?: string) {
    return render(await pageContent(version));
  }

  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-14T04:00:00.000Z"));
    vi.mocked(getBehavioralTemplate).mockReset().mockResolvedValue({ kind: "ok", data: tree as never });
    vi.mocked(getBehavioralTemplateVersions).mockReset().mockResolvedValue({ kind: "ok", data: versions });
  });

  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it("keeps an older version read-only and offers history navigation", async () => {
    const user = userEvent.setup();
    await renderPage("1");

    expect(getBehavioralTemplate).toHaveBeenCalledWith(ID, 1);
    // The header names the shown version with the category after it.
    expect(screen.getByText(/^Version 1 · /, { selector: "span" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Edit/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archive" })).toBeNull();
    const toggle = screen.getByRole("button", { name: "History" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);

    const panel = screen.getByRole("complementary", { name: "Version History" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-controls", panel.id);
    const current = within(panel).getByRole("link", { name: /^Version 2/ });
    expect(within(current).getByText("Version 2")).not.toHaveClass("min-w-0");
    expect(current).toHaveAttribute("href", `/reviews/templates/behavioral-assessment-template/${ID}`);
    expect(within(current).getByText("Current Version")).toBeVisible();
    expect(current).toHaveClass("rounded-pms-control");
    expect(current).not.toHaveClass("before:bg-primary");
    expect(current.closest("li")).toHaveClass("px-2");
    expect(current).not.toHaveAttribute("aria-current");
    const older = within(panel).getByRole("link", { name: /^Version 1/ });
    expect(older).toHaveAttribute("href", `/reviews/templates/behavioral-assessment-template/${ID}?version=1`);
    expect(older).toHaveAttribute("aria-current", "page");
    expect(older).toHaveClass("before:start-2", "before:bg-primary");
    expect(within(panel).getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Version History", "Today", "Yesterday",
    ]);
    expect(within(panel).getByText("12:30 AM")).toBeVisible();
    expect(within(panel).getByText("Not recorded")).toBeVisible();

    expect(within(panel).getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab();
    expect(current).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(panel).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it("opens a right-side drawer below lg and returns focus on Escape", async () => {
    const matchMedia = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...matchMedia(query), matches: query === "(width < 1024px)",
    }));
    const user = userEvent.setup();
    const view = await renderPage();
    const toggle = screen.getByRole("button", { name: "History" });

    await user.click(toggle);
    const drawer = await screen.findByRole("dialog", { name: "Version History" });
    expect(toggle).toHaveAttribute("aria-controls", drawer.id);
    expect(drawer).toHaveAttribute("data-swipe-direction", "right");
    const current = within(drawer).getByRole("link", { name: /^Version 2/ });
    const title = within(current).getByText("Version 2");
    expect(title).toHaveClass("min-w-0");
    expect(title.parentElement).toHaveClass("flex-wrap");
    expect(within(current).getByText("Current Version")).toBeVisible();
    expect(within(current).getByText("12:30 AM")).toBeVisible();
    expect(screen.queryByRole("complementary", { name: "Version History" })).toBeNull();

    view.rerender(await pageContent("1"));
    expect(screen.getByRole("dialog", { name: "Version History" })).toBe(drawer);
    expect(within(drawer).getByRole("link", { name: /^Version 1/ })).toHaveClass("before:bg-primary");
    expect(within(drawer).getByRole("link", { name: /^Version 2/ })).not.toHaveClass("before:bg-primary");

    view.rerender(await pageContent());
    expect(screen.getByRole("dialog", { name: "Version History" })).toBe(drawer);
    expect(within(drawer).getByRole("link", { name: /^Version 2/ })).toHaveClass("before:bg-primary");
    expect(within(drawer).getByRole("link", { name: /^Version 2/ })).toHaveAttribute("aria-current", "page");

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("omits History when the existing read is denied or has no versions", async () => {
    vi.mocked(getBehavioralTemplateVersions)
      .mockResolvedValueOnce({ kind: "forbidden" })
      .mockResolvedValueOnce({ kind: "ok", data: [] });
    await renderPage();
    await renderPage();
    expect(screen.queryByRole("button", { name: "History" })).toBeNull();
  });
  it("groups Monday through Sunday in Manila and orders timestamps newest first", async () => {
    vi.setSystemTime(new Date("2026-12-16T03:00:00Z"));
    vi.mocked(getBehavioralTemplateVersions).mockResolvedValue({ kind: "ok", data: [
      { version: 1, publishedAt: "2026-12-06T15:59:00Z", publishedByName: null, isCurrent: false },
      { version: 2, publishedAt: "2026-12-06T16:00:00Z", publishedByName: null, isCurrent: false },
      { version: 3, publishedAt: "2026-12-13T16:00:00Z", publishedByName: null, isCurrent: false },
      { version: 4, publishedAt: "2026-12-14T01:30:00+08:00", publishedByName: null, isCurrent: true },
    ] });
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByRole("button", { name: "History" }));
    const panel = screen.getByRole("complementary", { name: "Version History" });

    expect(within(panel).getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Version History", "This week", "Last week", "Older",
    ]);
    expect(within(panel).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      `/reviews/templates/behavioral-assessment-template/${ID}`,
      `/reviews/templates/behavioral-assessment-template/${ID}?version=3`,
      `/reviews/templates/behavioral-assessment-template/${ID}?version=2`,
      `/reviews/templates/behavioral-assessment-template/${ID}?version=1`,
    ]);
  });
});
