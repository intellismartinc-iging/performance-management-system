# Handoff: one back link, the Results pages, and the donut tooltip (2026-12-15)

## Objective

Three requests of the user: one reusable back button with the same look everywhere; the Results list in line with the other modules; the Employee Evaluation Results page redesigned in line with Review Details. And a donut tooltip that could not be read.

## State

Done and uncommitted on the checkout of `feat/pip-nte-history`, with the color and motion work of `2026-12-15-pms-color-system.md` and `2026-12-15-pms-motion.md`. Commit nothing until the user says so.

Verified: `web` tests 197 files and 2,265 tests pass, `pnpm lint`, `pnpm typecheck`, and `pnpm --filter @pms/web build`. Seen in the browser as HR on localhost, read only: the donut tooltip at 1440 px (top, bottom, and right of the ring), the Results list and one result at 1440 and 375 px in light, the result in dark, the back link on the result, the cycle wizard, the PIP enrollment, and a 202 File (color about 4.6 to 1 on the page, computed by hand, hover darkens it, no flash from the page fade).

Not verified: the manager and employee views of Results, the back links on goal records and the review form in a browser (their tests pass), the question before leaving a dirty form in a browser, the `Back to Builder` preview, Firefox, and Safari.

## What changed

| Part          | Change                                                                                                                                                                                                                                                                                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Donut tooltip | The blurred middle of the ring came after the chart in the page and painted over the tooltip, so its words lay on the tooltip's words. The middle is first now. The tooltip sits right of and below the pointer (10 px, as in the bar chart) and stops at the edge of the figure, because the card clips there: an earlier version put it left of the pointer and the card cut it |
| `BackLink`    | One component (`components/molecules/back-link.tsx`) with `BackButton` and `BackLinkPlaceholder`. It replaces fifteen hand-written links in five looks. Rule and states: `web/DESIGN.md`, section 8                                                                                                                                                                               |
| Results list  | A way back to Reviews, one toolbar row with Export Results at its end (new `trailing` slot of `ListingToolbar` and `FilterBar`; `FilteredTable` uses it; `ListingToolbarSkeleton` and `ToolbarTableSkeleton` follow), filter words "All Review Cycles" and "All Departments", `back` on `ListingPageTemplate`                                                                     |
| One result    | Way back over the heading, `FactsCard` (taken out of `ReviewSummary`, which uses it too), three metric cards, `SectionCard` for each part. Its loading state and header skeleton follow                                                                                                                                                                                           |

## Added the same day, after a second look by the user

The first metric card (the overall rating) had no line under its number, so the cards of a row left a blank space under it: it now says "Weighted from the scores below". The written feedback was hard to scan (the author repeated on each answer, and the question and the answer looked alike): `result-feedback.tsx` groups the answers by who wrote them. The shadcn `Message` component was considered and not used: it lays out a chat (bubbles, sides, a sender and a receiver), and these are static answers per person.

## Decisions and deviations

| Decision                                                                 | Reason                                                                                                                                                                                    |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The back link has no hover fill                                          | The planned fill (`bg-muted`) puts the link color at about 4.4 to 1 (computed by hand), under 4.5. A hover darkens the words and moves the chevron instead                                |
| The scoring form and the goal record change from a button to a link      | A way back to another page is a link. The question before leaving a dirty form stays: `onClick` keeps the link from going. Tests moved from button to link, and from `push` to the `href` |
| Export Results stays at the end of the toolbar, saving the filtered rows | The user's answer. The header option would have saved all rows                                                                                                                            |
| `ListingPageSkeleton` has no `back`                                      | Nothing uses it with one. The Results `loading.tsx` goes through `ListingPageTemplate`, which has it                                                                                      |
| No count-up on the three score cards                                     | The scores have decimals and `CountUp` rounds                                                                                                                                             |

## Modules changed that I do not own

For their owners to review: `employee-files` (its own `back-link.tsx` is deleted, and its pages use the shared one), `pip` (the form page, the plan record, and their skeletons), `position-goals` (the goal record and its skeleton), `review-templates` (the three behavioral template views and the KPI editor), `review-cycles` (the cycle wizard, cycle details, `ReviewSummary`, and the results files), `evaluations` (the scoring form). Each change is the way back only, except `ReviewSummary` and the results files.

## Left alone, on purpose

"Back to Builder" in the header actions of a template builder (an action), the step button "Back" of the wizard, "Back to Draft" (a dialog), `features/auth/components/back-to-login.tsx`, and the "Back to dashboard" of the error pages. `tests/unit/back-link-use.test.ts` names them.

## Open items

- The user judges the look: the designer has no pictures of the two Results pages.
- The row line color on the dashboard lists (`--border`) is still pale: no stronger one was applied unasked.

## Prompt to continue

> Read `AGENTS.md`, then `docs/handoffs/2026-12-15-pms-back-link-results.md` and `web/DESIGN.md` section 8. The work is uncommitted on the checkout; do not commit until asked.
