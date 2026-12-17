# Handoff: cycle redesign, run G, the Cycles register (2026-12-16)

## Objective

Run G of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 7b): the Review Cycles register to image 20, without tabs. It follows runs A to F (the `2026-12-16-create-cycle-*.md` handoffs).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to F and of `2026-12-16-review-stage-highlight-and-tunnel.md`. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

**The sideways scroll is fixed (2026-12-16, the user asked):** the table was 1253 px wide in a 1047 px box at 1440 px. It now fits at 1440 px (1047 in 1047) and at 1280 px (922 in 922), with `density="compact"` on the shared `DataTable`, and Review Type, Review Period, the name, and the progress line free to wrap.

Seen in a browser as HR on localhost, read only: the register at 1440x900 and 1280x800 in light and dark and at 375 px in light; a sort on every heading; the status and period selects; a page change, which showed the new page from its top; the green Active pill in the register and on a cycle details page. Saved and launched nothing.

Not verified: an Active pill on a Goals page (the data has none there), the calendar skeleton in a slow load, a screen reader, Firefox, and Safari.

## What changed

| Part     | Change                                                                                                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register | `review-cycles-table.tsx`: no tabs; the three filters; sort on every heading; the progress cell; Participants at the start; the period and deadline through `utils/workspace-date.ts` |
| Page     | `app/(workspace)/review-cycles/page.tsx` and `loading.tsx`: no `hasTabs`; the list scrolls in the body of the listing template                                                        |
| Skeleton | `CycleRegisterSkeleton` is a `ToolbarTableSkeleton` with no tabs                                                                                                                      |
| Shared   | `filtered-table.tsx` takes `sortValues`; a filter takes an `icon` (`filter-bar.tsx`); `utils/sort-by-value.ts` (new); `formatPeriod`                                                  |
| Tone     | `CYCLE_STATUS_TONES.active` is `assigned` (green). Cycle Details and the Goals pages read the same map                                                                                |
| Step 5   | The Evaluation Period reads with `formatPeriod`                                                                                                                                       |

## Decisions

| Decision                                                                                                                                                                                                     | Reason                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Status colors** (question 2 of the run prompt, answered by the user on 2026-12-16): Cycles Active is green, PIP Active is unchanged, Completed is blue everywhere. The designer is still to confirm Active | Image 20; the color document does not name Active. Run I does not ask again                                                                   |
| The progress shows the submitted share, not the completed share as before                                                                                                                                    | Image 20 and row 18 of the plan. `submittedCount` already includes the completed ones                                                         |
| A cycle with no assessment says "No assessments yet", with no bar, and sorts last by Progress                                                                                                                | "0 of 0 submitted 0%" reads as late                                                                                                           |
| `sortByDate` is unchanged and the Deadline column keeps it                                                                                                                                                   | Three other lists use it                                                                                                                      |
| The name stays a blue link                                                                                                                                                                                   | Every other register does so; the image draws it dark                                                                                         |
| The Deadline column formats by `formatWorkspaceDate` (Manila), not by the UTC formatter of before                                                                                                            | PRD 2.6. A deadline that the wizard saves is the end of a Manila day, so the day shown is the same; a column behaves differently all the same |
| `formatPeriod` takes no empty end                                                                                                                                                                            | The API has no cycle without both days                                                                                                        |

## Not changed

- The backend and the shared schema. The Reviews list keeps its tabs (they are views by role).
- Cycle Details still writes its period with "to": run H redraws that page.
- Accepted: with no tabs, a new filter or search no longer scrolls the list back to the top. A new page still does. The filed plan accepted this.

## Security

No new action, endpoint, field, or dependency. The register shows the same rows as before. Scanned for raw HTML, links, requests, and storage: `review-cycles-table`, `cycle-skeletons`, `filter-bar`, `filtered-table`, `sort-by-value`, `workspace-date`, and the register `page` and `loading`. The one link is the name of a cycle, an internal path from its `cycleId`, as before. No finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles` (table, skeleton, page). Shared with other modules: `filtered-table`, `filter-bar`, `workspace-date`, and the cycle tone that the Goals pages of `position-goals` show.

## Open items

- Runs H to L of the plan. Run H is Cycle Details (images 21 to 24).
- Runs A to G share files and are not committed.

## Checks

| Command                                  | Result                                                        |
| ---------------------------------------- | ------------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 217 files, 2579 tests pass (before this run: 215 files, 2564) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                        |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                     |

Failing runs before the code: the sort and period helpers against stubs (8 failed) and the register with its neighbors (23 failed).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to F. Do run H only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
