# Handoff: cycle wizard redesign, run F (2026-12-16)

## Objective

Run F of `docs/plans/2026-12-15-create-cycle-redesign.md` (Parts 6 and 7): step 5, Review & Launch, to images 12 to 16, and the toast of image 17. It follows runs A to E (the handoffs `2026-12-16-create-cycle-shell.md`, `-step1.md`, `-step2.md`, `-step3.md`, and `-step4.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to E and of `2026-12-16-review-stage-highlight-and-tunnel.md`. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only (no Save, Schedule, Launch, or Cancel): step 5 of a new cycle with 19 reviewees at 1440x900 in light and dark and at 375 px in light; a page change in the table, which kept the card in place; the saved draft "ZZ schedule check" at 1280x800 with its "Before launch" list, and its "Fix in" button, which opened step 4.

Not verified: step 5 at 375 px in dark, a saved draft with peers, the toast in the browser (it needs a real save or launch), a screen reader, Firefox, and Safari. The gray boxes and the capital labels were seen in the browser after they were made. Not seen there: the line under "Position Template Assignments" and the words for a cycle with no component, both added later.

## What changed

| Part                         | Change                                                                                                                                                                                                                                                   |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 5                       | `cycle-review-summary.tsx` is the shell with the "Before launch" list, now above the cards. The cards: `cycle-review-cards.tsx` (1 and 2), `cycle-review-setup.tsx` (3), `cycle-review-workflow.tsx` (4), all new. It takes `options` from the step body |
| Read only                    | `participant-selection.tsx` (no `onSelectionChange`), `evaluation-component-cards.tsx`, `cycle-moved-fields.tsx`, and `stage-card.tsx` (`isReadOnly`); `READ_ONLY_BOX_CLASS` in `wizard-section.tsx`                                                     |
| Shared rules                 | `services/stage-content.ts` and `services/position-summary.ts` (new); `barredPeerIds` and `configuredReviewees` in `services/peer-candidates.ts`; `components/evaluation-content.tsx` (new), used by steps 4 and 5                                       |
| Pager (shared by every list) | `components/molecules/listing-pagination.tsx`: inside `data-page-anchor`, a page change shows the anchor and the first render moves nothing. Elsewhere it works as before                                                                                |
| Toast                        | No change: `review-cycle-saved-notice.test.tsx` already pins the words of image 17                                                                                                                                                                       |

## Decisions

| Decision                                                                          | Reason                                                                                                         |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| The step 5 table has its own caption, so its own list memory                      | A filter on the review step must not narrow step 2 without a sign                                              |
| No card of step 5 takes the errors of the wizard                                  | A saved draft lets HR jump there with errors set; a read-only value must not read as invalid or take the focus |
| A Goals line with nothing chosen shows the one published template of the position | The server matches it, so "Not set" would be wrong                                                             |
| The card is "3 Evaluation Setup" (image 14 says 2)                                | The true number                                                                                                |
| The templates show as text, with no preview link and no override list             | A review reads; step 3 edits                                                                                   |
| "Assessment Visibility" shows the three switches, gray                            | Until the matrix of Part V                                                                                     |
| The evaluation period reads "Jan 1, 2027 to Mar 31, 2027"                         | The image uses a dash; `formatPeriod` comes with run G                                                         |

## Not changed

- The readiness targets were already right for the new places of the fields; this run added a test for each step value of the API.
- The request body, the backend, and the shared schema. `services/cycle-draft.ts` is still 314 lines.
- `describeComponents` is still used outside the wizard. The gap that run D noted for run F (a weight that cannot be read was left out of the line) is gone: step 5 shows the weights as typed.

## Security

No new action, endpoint, field, or dependency. Step 5 shows the draft and the options that the page already holds, to the HR user who typed them. Reviewed by the diff (the new files: no raw HTML, no link built from input, no request, no storage): no finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles`: the components and services in the table above. The pager is a shared molecule that every list uses.

## Open items

- For the senior developer: the readiness issue "has no manager assigned yet" opens step 4, but nothing in the wizard can fix it (it was so before this run).
- Runs G to L of the plan. Run G is the Cycles register (image 20). Its open question (the color of Active) is in `.claude/prompts/create-cycle-redesign.md`, Part 1.
- Ask the designer for the sentences of the step cards, and the look of card 3 and of the Upward card in step 5 (no image).
- Runs A to F share files and are not committed.

## Checks

| Command                                  | Result                                                        |
| ---------------------------------------- | ------------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 215 files, 2564 tests pass (before this run: 211 files, 2525) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                        |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                     |

Failing runs before the code: the rules and the pager against stubs (14 failed) and the step 5 cards (15 failed). Rules that only ever passed were each broken on purpose, their tests seen to fail, and the code restored: the readiness targets moved (6 failed), one search for both tables (1), date inputs on the review step (2), the anchor shown on the first draw (1). The wizard test "marks nothing as wrong on the review step" is a guard with no failing run: the cards have no way to take errors. The capital labels, the gray boxes, and the line of card 3 are looks, seen in the browser, with no test. The line for a cycle with no component on step 5 was written test first (1 failed). The toast has no code change, so it has no red run.

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to E. Do run G only, by the prompt in `.claude/prompts/create-cycle-redesign.md`; answer its open question about status colors first. The work is uncommitted on `main`; do not commit until asked, and create no branch.
