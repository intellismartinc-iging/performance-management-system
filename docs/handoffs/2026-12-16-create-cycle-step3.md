# Handoff: cycle wizard redesign, run D (2026-12-16)

## Objective

Run D of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 4): step 3, Evaluation Setup, to images 05 to 07. It follows runs A to C (the handoffs `2026-12-16-create-cycle-shell.md`, `-step1.md`, and `-step2.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to C. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only (nothing saved: the register showed no new cycle): step 3 at 1440x900 in light, 1280x800 in dark, and 375 px in light and dark; a total other than 100 with the focus on its field; a template chosen on a card; a personal KPI choice and the "customized" count; the position search; one saved draft, whose templates and weights loaded.

Not verified: the preview link in a new tab (the built-in browser of the app opened it in the same tab; the link has `target="_blank"` and a test holds it), a real save or launch, a screen reader, Firefox, and Safari.

## What changed

| Part                   | Change                                                                                                                                                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Components and weights | `evaluation-component-cards.tsx` (new): cards 1 and 2. The weights are typed percents. `CycleComponentsFields` left `cycle-moved-fields.tsx`                                                                                                                                     |
| Position templates     | `cycle-templates-step.tsx` is card 3 with a search. `position-template-card.tsx` (new): one card for each position. The KPI table of every person and the "Default behavioral template" select are gone                                                                          |
| Draft                  | New `goalsWeight` and `behavioralWeight` (percents as typed, "50" and "50"), `kpiPositionChoices`, and `behavioralPositionChoices`; `behavioralDefaultId` and `behavioralOverrides` are gone. The request body keeps its shape: the backend and the shared schema did not change |
| Pure rules             | `services/position-assignments.ts` (new)                                                                                                                                                                                                                                         |
| Card header            | `wizard-section.tsx` takes `number` and `action`                                                                                                                                                                                                                                 |

## Decisions

| Decision                                                                                                   | Reason                                                                                                                    |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| No default behavioral template: HR picks one on each position card, and nothing is taken from another card | Row 7 of the plan and the image. The request names a template for each person. The user approved this with the plan       |
| A choice on a position card keeps the personal KPI choices                                                 | Clearing them would throw work away without a word. A person counts as customized when their choice differs from the card |
| "Customize individual assignments" shows only where the position has several published KPI templates       | Elsewhere there is nothing to customize                                                                                   |
| Both weights go out as typed; the filed plan sends behavioral as 1 minus goals                             | The complement would hide a wrong total. A test sends every split from 1/99 to 99/1 through the schema                    |
| A weight is a whole number from 1 to 99                                                                    | 0 would leave a ticked component out of the result, and the schema takes two decimals of a fraction                       |
| A saved cycle with one component loads "50" and "50"                                                       | So that ticking the other component is valid, as in a new draft                                                           |
| Continue does not ask for templates                                                                        | A draft may be saved without them, and the launch refuses it                                                              |
| "reviewees" on the cards, and "STEP 3 OF 5"                                                                | The word since run C, and the true step number (the image says 2)                                                         |

## Not changed

- A saved draft in which two people of one position hold different behavioral templates (only the API can make one) loads the most used one for the position, and the next save gives it to all of them. The old screen did the same with its overrides.
- `services/cycle-draft.ts` is 314 lines, past the 300 of the project rule. Loading a saved cycle (`draftFromDetail` and its helpers) is the part to move out, in a split of its own.
- Step 5 still says "participant". Its Components line shows the weights, not the templates: run F rewrites it.

## For run F

The Components line of `cycle-review-summary.tsx` leaves out a component whose typed weight cannot be read (`weightsOf` gives `NaN`, and `describeComponents` keeps weights above 0). Goals "abc" with behavioral "50" reads as "Behavioral Performance 50%". HR can reach step 5 that way only by the stepper, and the save refuses it.

## Security

No new action, endpoint, or input to the server, and no dependency. The request has the same fields; the server validates the weights (0 to 1, two decimals) and the template ids as before. The preview links go to pages of the app by ids that the options sent, in a new tab with `rel="noopener noreferrer"`. Reviewed by the diff: no finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/` (`cycle-templates-step`, `position-template-card` (new), `evaluation-component-cards` (new), `cycle-moved-fields`, `wizard-section`, `cycle-wizard-step-body`), `hooks/use-cycle-wizard`, `services/` (`cycle-draft`, `cycle-components`, `position-assignments` (new)).

## Open items

- Runs E to L of the plan. Run E is step 4 (images 08 to 11, 18, and 19).
- Run E: the shared schema requires a verification deadline, so ask the user before you hide its block for a cycle without goals (see the handoff of run B).
- Runs A to D share files and are not committed.

## Checks

| Command                                  | Result                                                    |
| ---------------------------------------- | --------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 205 files, 2461 tests pass (after run C: 203 files, 2333) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                    |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                 |

Failing runs before the code: the draft fields (121 failed), the number of a card and the place of the components (2 failed), card 3 (17 failed), the wrap of a long name (1 failed), and the two columns by card width (1 failed). The weight words and the two new files were written before their tests could fail for a reason, so each was proven by breaking one rule and watching its test fail, then restored: the old words (2 failed), "No position" last (1), the count of personal choices (1), the border of a chosen box (1), the read only lone weight (1), and the line and the none-chosen words of a box (2).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to C. Do run E only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
