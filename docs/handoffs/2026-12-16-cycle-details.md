# Handoff: cycle redesign, run H, Cycle Details (2026-12-16)

## Objective

Run H of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 7c): Cycle Details and its tabs, to images 21 to 24. It follows runs A to G (`2026-12-16-create-cycle-*.md` and `2026-12-16-cycles-register.md`). In the same request the user asked to stop the sideways scroll of the Cycles register: see the register handoff.

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to G and of `2026-12-16-review-stage-highlight-and-tunnel.md`. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only (no Cancel, Extend, Reopen, Finalize, or Release): an active, a completed, and a cancelled cycle; all five tabs; a cell menu, and the reopen dialog opened and closed with Escape; 1440x900 in light, 1280x800 in dark, and 375 px in light; the pinned summary and tabs while the overview scrolled; the register at 1440 and 1280. No console error.

The Progress matrix of a four-stage cycle fits at 1440 px (1057 in 1057). At 1280 px it scrolls sideways in its labeled scroll region (1044 px in 932). The register fits at both.

Not verified: a scheduled cycle (there is none), a peer or upward cell with a menu in the browser (tests only), an upward column, a cycle with many reviewees, a five-stage matrix, 375 px in dark, the Results panel of a cycle that is not finalized, a screen reader, Firefox, and Safari.

## What changed

| Part              | Change                                                                                                                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header and layout | `cycle-details.tsx` draws the header (`cycle-details-header.tsx`, new) and the frame of the wizard; `page.tsx` and `loading.tsx` dropped their own. Every notice path of `details-content.tsx` keeps the heading and the way back |
| Summary           | `cycle-summary-card.tsx` (new); `details-content.tsx` reads today in Manila after `connection()` and passes it down                                                                                                               |
| Overview          | Four count cards and "Cycle Information"; `MetricCard` takes an optional `icon`                                                                                                                                                   |
| Reviewees         | The columns of image 22. `details-content.tsx` reads the two template lists for this tab and joins by id                                                                                                                          |
| Progress          | A matrix, with `progress-stage-cell.tsx` (new). `services/cycle-progress.ts` and `matchesStatus` are deleted: nothing used them                                                                                                   |
| Results           | The department view of `results-table.tsx` (new columns, `rating-pill.tsx`). The Results page is unchanged                                                                                                                        |
| Rules             | `services/cycle-summary.ts`, `stage-status.ts`, `rating-tier.ts`, `people-filters.ts` (new)                                                                                                                                       |
| Tables            | `density="compact"` on `data-table.tsx`, `data-table-skeleton.tsx`, `toolbar-table-skeleton.tsx`, `filtered-table.tsx`                                                                                                            |

## Decisions

| Decision                                                                       | Reason                                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Peer and upward reviews stay reopenable, numbered, with no names               | The user chose it (2026-12-16). The filed plan offered Reopen for named stages only |
| "View response" is in the cell menu                                            | The old list had it for every review                                                |
| The tab address stays `?tab=participants` under the label Reviewees            | Other pages link to it                                                              |
| Each anonymous review counts as one evaluator                                  | The API masks the names                                                             |
| A reviewee is "In Progress" once anything is handed in, until all is completed | Part 7c step 1                                                                      |
| A submitted rating takes the level of the number that the page shows           | 4.995 shows "5.00 / 5", so it is level 5                                            |
| Submitted has a violet tile, not the red one of image 21                       | Row 20 of the plan                                                                  |
| History stays as a fifth tab                                                   | The answer in the run prompt                                                        |

## Departures and losses

- Table headings do not stay fixed while rows scroll, and the pager is not pinned in the card: the tab scrolls as a whole.
- The filters by status and by review type of Progress and Reviewees are gone (image 22 and 23), and so is the "Assignment completion" card.
- The line "Evaluators submit individual responses." of the overview is gone.
- A template shows its current name, not the name of the version that the cycle froze.

## Security

No new endpoint, action, or field, and no dependency. The page reads the same admin reads as before plus the two template lists, on the server, for the Reviewees tab only. Anonymity stays as the API masks it: a peer or upward cell shows counts and numbered actions, never a name, and the reopening rules are on the server. Scanned the run H components, services, `details-content.tsx`, `metric-card.tsx`, and `data-table.tsx` for raw HTML, links, requests, and storage: the links are internal paths built from ids of the API. No finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles` (the details page, its tabs, the skeletons, the register). Shared with other modules: `data-table`, `filtered-table`, the two table skeletons, and `metric-card`.

## Open items

- Ask the designer to confirm the colors of the rating pills, which reuse the status families (question 12 of the filed plan), and the real line under "Cycle Details".
- Runs I to L of the plan. Run I is the PIP list without its four count cards (images 25 and 26); `utils/sort-by-value.ts` is ready for its sort.
- Runs A to H share files and are not committed.

## Checks

| Command                                  | Result                                                            |
| ---------------------------------------- | ----------------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 221 files, 2639 tests pass (before this request: 217 files, 2579) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                            |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                         |

Failing runs before the code: the table density (3 failed, and later 4 for the wrapping headings), the three rule files against stubs (41 failed), the header and overview (15 failed), the three tabs (31 failed). The rating level of a score a hair under 4.995 was proven by putting the old rounding back (1 failed). The locked branch of the overall status passed against its stub, so it was broken once (2 failed) and restored. The compact rules start at the small breakpoint, so the stacked cards of a phone keep their usual sides (3 failed first). The menu button counted in the column width (it lay over the next column), the unclipped pill, and the wrapping of the summary facts are looks, seen in the browser, with no test.

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to G. Do run I only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
