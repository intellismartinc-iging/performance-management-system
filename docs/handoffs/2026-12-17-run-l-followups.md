# Run L follow-ups: HR reviews about themselves, phone matrix, browser checks

## Objective

Close two defects found after run L (`2026-12-16-stage-visibility.md`): an HR administrator could open any review about themselves by its link, and the visibility matrix cut its column words on a phone.

## State

All work is on `main` at `5bfddb1`, uncommitted with runs A to L. No push, no pull request.

| Check                                   | Result                                                                                                                                                                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend, direct review and Reviews list | Red: 8 new tests of the direct review fail, then 1 new test of the list fails. Green: full suite, 68 files, 1418 tests. `tsc --noEmit` passes.                                |
| Reopen of a review about oneself        | Red: 3 backend tests and 1 web test fail. Green: backend 1421 tests, web 2662 tests, shared types 203 tests, lint, typecheck, `tsc --noEmit`.                                 |
| Web, matrix                             | Red: 1 new test fails (no scroll region). One older test then failed because it counts the regions of its card; it now lists the matrix region. Green: 221 files, 2661 tests. |
| `pnpm lint`, `pnpm typecheck`           | Pass.                                                                                                                                                                         |
| Matrix in a browser                     | No column word is split at 320, 375 (step 4 and step 5, light and dark), or 1440 (step 4). The page has no sideways scroll.                                                   |

## Decisions

| Decision                                                                                                                                                                                | Reason                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| About themselves, an HR administrator reads a review as any subject does: no answers before the release, then the Employee cell of the stage. Their own self review stays open to them. | The same rule as their own result. The administrator role is for reviews about others.                                                                                       |
| The stage cards of such a review carry no assignment ids, and an anonymous review shows no other stage.                                                                                 | The cards are a second path to the same answers.                                                                                                                             |
| The Reviews list shows an HR administrator their own rows by the subject rule.                                                                                                          | Without it, the list offered a review of a cancelled cycle that now answers 404.                                                                                             |
| Nobody reopens a review about themselves. The service refuses it with 403, and the progress menu hides the item.                                                                        | The user decided it. A reopening changes the reviews that count for a result. A company with one HR administrator then has nobody to reopen the reviews of that person.      |
| The matrix scrolls sideways when its words do not fit.                                                                                                                                  | Cutting words was the defect. It fits at 375 on step 4; it scrolls at 320, and at 375 on step 5, where the HR Manager column (checked, read only) starts partly out of view. |

## What the run L handoff now gets wrong

- Its statement that HR sees their own matrix-backed result after release: their own result now follows the Employee cells.
- Its statement that direct review access keeps evaluator access: for an HR administrator who is the subject, both the direct review and the list follow the subject rule.
- Its pending browser acceptance: partly done, see below.

## Changes since the run L handoff

The change to the own result and the status pill were made by Codex after its handoff. The rest is from this follow-up.

| File                                                                                     | Change                                                                        | Owner                                     |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------- |
| `backend/src/modules/review-cycles/services/review-assessment.service.ts`                | `administers` replaces the role check in `findVisible` and in the stage cards | Review cycles: senior developer to review |
| `.../review-assessment.service.spec.ts`                                                  | 8 tests for an administrator who is the subject                               | Same                                      |
| `.../reviews.service.ts` and its spec                                                    | The same subject rule for the rows of an administrator about themselves       | Same                                      |
| `.../results.service.ts` and its spec                                                    | The own result of an HR administrator follows the Employee cells              | Same                                      |
| `review-assessment.service.ts`, `review-cycles.service.ts` and their specs               | `reopen` refuses the subject; the participants carry `isCaller`               | Same                                      |
| `packages/shared-types/src/dtos/review-cycle.schema.ts`                                  | `isCaller`, optional, on a participant. Run `pnpm build:packages`.            | Same                                      |
| `packages/shared-types/test/review-cycle.test.mjs`                                       | A participant keeps `isCaller` through the contract                           | Same                                      |
| `web/tests/component/cycle-details.test.tsx`                                             | No reopen item on the own row                                                 | Review cycles                             |
| `web/src/features/review-cycles/components/visibility-matrix.tsx`                        | Whole words, a focusable scroll region                                        | Review cycles                             |
| `web/tests/component/wizard-result-visibility.test.tsx`, `cycle-review-summary.test.tsx` | The new test and the region list                                              | Review cycles                             |
| `web/src/features/review-cycles/components/progress-stage-cell.tsx`                      | The status pill opens the cell menu; no separate button                       | Review cycles                             |

## Browser checks of run L (HR account, read only, 2026-12-17)

The user ran the stage visibility migration. The matrix shows in step 4 and, read only, in step 5. The progress pill menu opens with numbered peer reviews and no names, with a 44 px hit area. The results list and one released result open. Nothing was saved, launched, finalized, or released.

## Not verified

- The access rule for HR reviews about themselves in a browser: no local data has an HR administrator as a reviewee. Tests only.
- Partial and zero access to a released result, the release confirmation, and the employee and manager views.
- The matrix in the release confirmation at phone width.
- A progress cell with nothing submitted (plain pill, no menu): every cell seen was completed.
- Keyboard focus on the new scroll region of the matrix.
- A screen reader, Firefox, and Safari.

## Open

1. Not seen in a browser: the refused reopen and the hidden menu item.
2. "View response" on the own progress row of an HR administrator opens a withheld page before the release.
3. The senior developer reviews the review-cycles changes. The designer confirms the recommended answers of section 6 of the plan.

## Prompt to continue

> Read AGENTS.md, `docs/handoffs/2026-12-16-stage-visibility.md`, and this handoff. Work on main with all uncommitted changes in place. Commit and push only when the user asks.
