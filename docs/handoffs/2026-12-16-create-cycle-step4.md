# Handoff: cycle wizard redesign, run E (2026-12-16)

## Objective

Run E of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 5): step 4, Assessment Workflow, to images 08 to 11, 18, and 19. It follows runs A to D (the handoffs `2026-12-16-create-cycle-shell.md`, `-step1.md`, `-step2.md`, and `-step3.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A to D and of `2026-12-16-review-stage-highlight-and-tunnel.md`. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only (nothing saved or launched): step 4 of a new cycle with 7 reviewees at 1440x900 in light and dark, 1280x800 in light, and 375 px in light; peer on, auto-assign, the dialog with one open panel, Escape with the focus back on its button, a refused Continue with the focus on the first wrong field; one saved draft, whose stages and deadlines loaded.

Not verified: a saved draft with peers (there is none), the upward card and the dialog in dark, a real save or launch, a screen reader, Firefox, and Safari. The dialog with 200 reviewees opened in a test render only, not in a browser.

## What changed

| Part         | Change                                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Stage cards  | `cycle-stages-step.tsx` rewritten, with `stage-card.tsx` (new). It takes the draft, the options, and `onEdit`                       |
| Peers        | `peer-reviewer-assignment.tsx`, `peer-assignment-dialog.tsx`, and `peer-reviewee-card.tsx` (new). `anonymous-stages.tsx` is deleted |
| Rules        | `services/peer-candidates.ts`, `services/auto-assign-peers.ts`, `services/stage-order.ts` (new)                                     |
| Moved fields | The goal deadlines are a muted block in the self card; "Result Visibility" is titled "Assessment Visibility"                        |
| Words        | "Managerial Assessment" is "Manager Assessment"                                                                                     |

## Decisions

| Decision                                                                              | Reason                                                                                                                                        |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| The stages keep the order Self, Manager, Peer, Upward, HR; image 18 shows Peer second | A stage is locked until the one before it is done, so the image order would make the manager wait for the peers. The user chose the app order |
| The goal deadlines show also without Goals                                            | The save requires the verification deadline. The user chose to show them                                                                      |
| Manager and HR show "Required", not a checkbox                                        | Row 5 of the plan: PRD Cyc-003 makes them fixed                                                                                               |
| A card shows the place of its stage among the stages that run                         | The server counts the same way ("the HR evaluator of stage 3"), and the errors are keyed by that place                                        |
| Peer and Upward show Behavioral Performance only, though image 18 shows both chips    | Every stage answers the behavioral questions, and `goalsOf` opens the goals to the person, the manager, and HR only                           |
| A reviewee is configured only with enough eligible peers and no barred one            | The launch refuses a barred peer, so the count must not say ready                                                                             |
| Auto-assign removes nothing and stops at 20 peers                                     | No confirmation is needed; the save refuses more than 20                                                                                      |
| "Assessment Visibility" keeps the note of today, not the sentence of the image        | The image says "during the review cycle", which is wrong for two of the three switches until the matrix (Part V)                              |
| "reviewees" in the counting lines; the button and the dialog keep "per Employee"      | The word since run C; the title is the label of image 19                                                                                      |

## Not changed

- The request body, the backend, and the shared schema. `services/cycle-draft.ts` did not change in this run (still 314 lines).
- With no HR administrator outside the participants, the HR card says that none is available. That is the behavior of before.
- On a screen reader the order of the cards is told by "Stage n"; an optional stage that is off has no number.

## For the next runs

- Run F rewrites step 5. It still says "participant" there, and its "Fix in ..." targets need a test for each step value.
- Part V replaces the three switches with the matrix, and then uses the sentence of the image.

## Security

No new action, endpoint, field, or dependency. The peer ids go to the server as before, and the server still refuses a manager, the HR evaluator, or an HR administrator as a peer (`checkPeerChoices`, D12): the filtering in the browser is only for the person who types. `Math.random` picks peers; the choice is no secret and is shown to HR, who can change it. Names show only on this HR screen, as before. Reviewed by the diff (the step 4 files: no raw HTML, no link built from input, no request, no storage): no finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/` (`cycle-stages-step`, `cycle-wizard-step-body`, `cycle-moved-fields`, `stage-card`, `peer-reviewer-assignment`, `peer-assignment-dialog`, `peer-reviewee-card` (new), `anonymous-stages` (deleted)) and `services/` (`peer-candidates`, `auto-assign-peers`, `stage-order` (new)).

## Open items

- Runs F to L of the plan. Run F is step 5 and the toast (images 12 to 17).
- Ask the designer: the order of Peer and Manager, where the anonymity minimum stands, and the look of the Upward card (no image).
- Runs A to E share files and are not committed.

## Checks

| Command                                  | Result                                                        |
| ---------------------------------------- | ------------------------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 211 files, 2525 tests pass (before this run: 206 files, 2467) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                        |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                     |

Failing runs before the code: the three rule files against stubs (26 failed), the peer block and the dialog against stubs (25 failed), and the stage cards with their neighbors (28 failed). The red run of the stage cards failed on the new props of the component, not on its rules, and the wizard test for the focus on step 4 was added after the code. So each rule was then broken on purpose, its test seen to fail, and the code restored: numbers by card place (1 failed), the deadline error keyed by card place (1), peers reading the goals (2), the minimum only with a peer stage (1), the goal block after the stage fields (1, the focus test), and a toggle that does nothing (2, after the removal test was made to start from a list with a peer stage).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A to D. Do run F only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
