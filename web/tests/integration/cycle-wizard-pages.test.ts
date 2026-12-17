import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

const DETAIL = {
  cycleId: "7d47ea3a-ec86-4120-abde-c13b7b14dbf4",
  state: "draft",
  participants: [],
};
vi.mock("@/features/review-cycles/services/review-cycle-reader", () => ({
  getReviewCycle: async () => ({ kind: "ok", data: DETAIL }),
  getReviewCycleOptions: async () => ({ kind: "ok", data: { employees: [] } }),
  getReviewCycleReadiness: async () => ({ kind: "ok", data: [] }),
}));
vi.mock("@/features/review-cycles/services/cycle-draft", () => ({ draftFromDetail: () => ({ participantIds: [] }) }));
vi.mock("@/features/review-cycles/components/cycle-wizard", () => ({ CycleWizard: () => null }));
vi.mock("@/features/review-cycles/components/cycle-skeletons", () => ({ CycleWizardSkeleton: () => null }));
vi.mock("@/features/review-cycles/components/review-cycles-content", () => ({ ReviewCycleNotice: () => null }));
vi.mock("@/features/review-cycles/services/manage-review-cycle", () => ({
  cancelReviewCycle: vi.fn(),
  launchReviewCycle: vi.fn(),
  scheduleReviewCycle: vi.fn(),
}));
const { createAndLaunchReviewCycle } = vi.hoisted(() => ({ createAndLaunchReviewCycle: vi.fn() }));
vi.mock("@/features/review-cycles/services/save-review-cycle", () => ({
  createReviewCycle: vi.fn(),
  updateReviewCycle: vi.fn(),
  createAndLaunchReviewCycle,
}));

import EditReviewCyclePage from "@/app/(workspace)/review-cycles/[cycle-id]/edit/page";
import NewReviewCyclePage from "@/app/(workspace)/review-cycles/new/page";

type Loader = ReactElement<Record<string, unknown>> & { type: (props: unknown) => Promise<ReactElement<Record<string, unknown>>> };

/** The element that the server component inside the Suspense boundary of a page returns. */
async function wizardOf(page: ReactElement) {
  const loader = (page.props as { children: Loader }).children;
  return loader.type(loader.props);
}

const edit = async (query: Record<string, string | string[]>) => {
  const page = EditReviewCyclePage({
    params: Promise.resolve({ "cycle-id": DETAIL.cycleId }),
    searchParams: Promise.resolve(query),
  });
  return ((await wizardOf(page)).props.edit as { launchRefused?: boolean }).launchRefused;
};

describe("the pages of the cycle wizard", () => {
  it("opens a draft on the review step only for the one flag of a refused launch", async () => {
    expect(await edit({ launch: "refused" })).toBe(true);
    expect(await edit({})).toBe(false);
    expect(await edit({ launch: "The cycle was deleted" })).toBe(false);
    expect(await edit({ launch: ["refused", "refused"] })).toBe(false);
  });

  it("lets a new cycle be launched, through the action that saves it first", async () => {
    const wizard = await wizardOf(NewReviewCyclePage());

    expect(wizard.props.onLaunchNew).toBe(createAndLaunchReviewCycle);
  });
});
