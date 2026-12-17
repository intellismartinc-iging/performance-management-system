import type { StageKind } from "@/features/review-cycles/services/cycle-draft";

/** The title and the line of each stage card, on step 4 and on the review step. */
export const STAGE_WORDS = {
  self: { title: "Self-Assessment", note: "Employees evaluate their own performance." },
  manager: { title: "Manager Assessment", note: "Managers review the employee's performance." },
  peer: { title: "Peer Assessment", note: "Selected peers evaluate the employee's performance. Nobody reads their names." },
  upward: {
    title: "Upward Assessment",
    note: "The direct reports of a participant evaluate, when there are enough of them. Nobody reads their names.",
  },
  hr: { title: "HR Assessment", note: "HR finalizes the review." },
} as const satisfies Record<StageKind, { title: string; note: string }>;

/**
 * What a stage answers. Every stage takes the behavioral questions. The goals open only to the
 * person, the manager, and HR, so a peer or a direct report never reads them.
 */
export function contentOf(kind: StageKind, { usesGoals, usesBehavioral }: { usesGoals: boolean; usesBehavioral: boolean }): string[] {
  const readsGoals = usesGoals && kind !== "peer" && kind !== "upward";
  return [...(readsGoals ? ["Goals Performance"] : []), ...(usesBehavioral ? ["Behavioral Performance"] : [])];
}
