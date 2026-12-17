# Handoff: cycle redesign, run J, Locked and Not Started in the Review Status chart (2026-12-16)

## Objective

Run J of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 7e). Not Started and Locked share the Gray Chart color, because the designer's color document says so, and their arcs touch in the donut. Make them readable with no new color. It follows runs A to I (`2026-12-16-create-cycle-*.md`, `2026-12-16-cycles-register.md`, `2026-12-16-cycle-details.md`, `2026-12-16-pip-list.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to I. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only, period This Quarter, with Not Started 2 and Locked 3: the two gray arcs apart, the lock in the legend, the hover on the Locked arc (it grows, its legend row is marked, the middle blurs, the tooltip shows the lock), 1440 px in light and dark, and 375 px in dark. The last page load showed no issue badge.

With the pointer moved from the Locked arc to the Not Started arc in steps, the highlight went from one to the other with no blank state between. A pointer that rests inside the 2 degree gap is over no slice; this was not tried.

Not verified: the manager and employee dashboards (no such account; the employee one has the Overdue slice), 375 px in light, a period with a single slice above zero in a browser (tests only), the draw animation watched on screen, a screen reader, Firefox, and Safari.

## What changed

| File                                                                                | Change                                                                                                                                                          |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/organisms/donut-chart.tsx`                                              | 2 degrees between slices. The ring takes no slice of zero (the legend still lists it). A config entry with an `icon` draws it in the legend in place of the dot |
| `features/dashboard/services/chart-config.ts`                                       | `locked` has `LockIcon`. A wrong comment is corrected                                                                                                           |
| `features/dashboard/components/chart-panels.tsx`                                    | `"use client"`                                                                                                                                                  |
| `web/DESIGN.md`                                                                     | The rule for two statuses of one family in one chart (2.5); the stale "Chart colors" row                                                                        |
| `tests/component/donut-chart.test.tsx`, `tests/unit/dashboard-chart-config.test.ts` | The drawn angles, the legend mark, the hover index, the icon, the client module                                                                                 |

## What the plan did not foresee

| Finding                                                                                                         | Effect                                                                                                                                                                                                       | Fix                                                                                      |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| The animation of Recharts 3.8.0 (`lib/polar/Pie.js`) gives a gap to every slice after the first, a zero one too | A doubled gap, and with many zeros the ring runs past 360 degrees, so Locked lies over Not Started. The angle tests showed 4 and 10 degrees in place of 2                                                    | Zero slices are not handed to the `Pie`. The hover reads the index in the filtered rows  |
| `chart-panels.tsx` was a Server Component, and an icon is a function                                            | The whole dashboard showed "Something went wrong". The six dashboard and chart test files passed (59 of 59) with the bug in place. The full suite, lint, typecheck, and the build were not run in that state | `"use client"` on the panels, whose props are plain data. A test reads the source for it |

The tooltip of `ui/chart.tsx` also draws a config icon, so the Locked tooltip shows the lock in the muted text color in place of the gray dot.

## The rest of the app

`DonutChart` has one caller, and the four goal statuses of the bar chart use four different families: no other chart holds two statuses of one color.

## Security

No new read, action, input, or dependency. The client boundary moved from the two charts up to the panels, so `view`, `title`, `goalStatus`, and `reviewStatus` now cross it whole, not as the filtered slice list. Every count in them is already on the screen: the HR view gets `overdue: 0` from the API (`dashboard-counts.ts`), and the other views draw it. No finding. Overall risk: none.

## Modules changed

Dashboard (`chart-config.ts`, `chart-panels.tsx`) and the shared `donut-chart.tsx`.

## Open items

- Question 12 of the filed plan stands: a second gray of the designer for Locked would be their choice.
- Ask the designer about the lock: at 10 px (the size of the dot, as planned) its outline is under 1 px wide. In the browser it reads faint in light mode and clearer in dark, lighter than the filled dots. The size was left as the plan says.
- Runs K and L of the plan. Run K is Part 8, the layout wrap-up with browser checks of every page.
- Runs A to J share files and are not committed.

## Checks

| Command                                  | Result                                                     |
| ---------------------------------------- | ---------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 221 files, 2655 tests pass (before run J: 221 files, 2646) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                     |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                  |

Failing runs before the code: 6 (no gap, no icon, no lock); then 2 for the zero slices of the animation (4 and 10 degrees); then 1 for the client module. The hover index test was proven by putting the old line back (1 failed).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to I. Do run K only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
