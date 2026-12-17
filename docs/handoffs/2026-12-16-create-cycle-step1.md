# Handoff: cycle wizard redesign, run B (2026-12-16)

## Objective

Run B of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 2): step 1, Cycle Details, to images 02 and 03. It follows run A (`2026-12-16-create-cycle-shell.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of run A. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Checks and results are in the last section. Seen in a browser as HR on localhost, read only (nothing saved, the register showed no new cycle): step 1 at 1440x900 in light and dark and at 375 px in dark; a refused Continue on step 1 and on step 4; the moved blocks on steps 3 and 4 at 1280x800.

Not verified: a real save or launch, step 1 at 375 px in light, Firefox and Safari (Safari draws no calendar icon in a date input), and a screen reader.

## What changed

| Part         | Change                                                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 1       | `cycle-details-form.tsx` is three cards: Basic Information, Evaluation Period, Assessment Schedule. Required marks, placeholders, and the labels of the images ("Evaluation Start Date", "Evaluation End Date")                                         |
| Card         | `wizard-section.tsx`, used by step 1, the moved blocks, and the skeleton                                                                                                                                                                                |
| Moved fields | `cycle-moved-fields.tsx`: the components now stand at the top of step 3; the accomplishment and verification deadlines at the top of step 4; Result Visibility at its end. `cycle-wizard-step-body.tsx` places them                                     |
| Owners       | `stepOfPath` follows the fields. `cycle-review-summary.tsx` keeps the step that the API names, and overrides `verificationDeadline` and `accomplishmentDeadline` (step 4) and `behavioralWeight` (step 3), which the API reports under the details step |
| Empty dates  | They said "Invalid ISO date". `use-cycle-wizard.ts` gives them the words of an empty field                                                                                                                                                              |
| Skeleton     | The three cards of step 1                                                                                                                                                                                                                               |

## Decisions and departures from the images

| Decision                                                               | Reason                                                                                                               |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The moved fields move now, with their look                             | The answer of the user (2026-12-16). Their new steps come in runs D and E, and the verification deadline is required |
| Native date inputs, not `DateField`                                    | The browser draws "mm/dd/yyyy" and the calendar icon of the images, and a day can be typed                           |
| "Description (optional)"                                               | The API accepts an empty description (row 2 of the plan)                                                             |
| "Dates are in Asia/Manila time." after the line of Assessment Schedule | The image drops it, and it is true of every date (PRD 2.6)                                                           |
| `FormSection` is not used for the cards                                | It draws the title on the border line. Its caller, the employee form, is unchanged                                   |

## For run E

Part 5 of the plan shows the block "Goal Accomplishment & Verification" only when goals are chosen. The shared schema requires a verification deadline for every cycle, so hiding the block would make a cycle without goals impossible to save. Ask the user before you hide it.

## Security

No new action, endpoint, input, or dependency. The changes show and place fields that existed; the server checks of the save are unchanged. Reviewed by the diff: no finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/` (`cycle-details-form`, `cycle-moved-fields` (new), `wizard-section` (new), `cycle-wizard-step-body`, `cycle-review-summary`, `cycle-skeletons`), `hooks/use-cycle-wizard`, `services/cycle-draft`. Part of Part 6, step 3, of the plan is done early (the readiness overrides).

## Open items

- Runs C to L of the plan. Run C is step 2 (image 04); step 2 still heads itself "Select Employees".
- Run A is not committed either: the two runs share files.

## Checks

| Command                                  | Result                                                          |
| ---------------------------------------- | --------------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 203 files, 2323 tests pass (after run A: 200 files, 2302 tests) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                          |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                       |

Each change had a failing run first: the field owners and readiness overrides (12 failed), step 1 and the moved blocks (17 failed), the skeleton, the card title (2 failed), and the empty date words (1 failed).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and the one of run A. Do run C only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
