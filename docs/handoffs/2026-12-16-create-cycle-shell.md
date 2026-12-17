# Handoff: cycle wizard redesign, run A (2026-12-16)

## Objective

Redesign Create and Edit Review Cycle to the designer's images, in runs A to L of `docs/plans/2026-12-15-create-cycle-redesign.md`. Run A is Part 1: the frame of the wizard (header, stepper, footer). The step bodies keep their old look until runs B to F.

## State

Run A is done and uncommitted on `main` (`5bfddb1`, pull request 26 merged). Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Verified: results are in the last section. Seen in a browser as HR on localhost, read only. Before the stepper moved to a container query: Create at 1440x900, 1440x790, 1366x650, and 375x812 in light (the 39.5 percent figure is from this pass), and at 1440x900 and 375x812 in dark. On the current code: 800x600 and 1280x800 only. Also a refused Continue with the focus on the wrong field; step 2 with step 1 done; the review step of a saved draft with `?launch=refused`; the launch dialog of a new cycle, opened and closed with Cancel (the register showed no new cycle after it); the stepper at 800 px and 1280x800.

Not verified: a real launch or save from a new cycle (it would create a record), the double confirm guard against the real dialog (a test proves it with a stand-in dialog), the back link with a dirty form in a browser, Firefox, Safari, and a screen reader.

## What changed

| Part               | Change                                                                                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Double confirm     | `LaunchNewCycle` answers one question once: a second click on a closing dialog would have saved the cycle twice                                                                                                                                           |
| Frame              | `cycle-wizard.tsx` draws a `record-header` box, a `PinnedBody` with the step card and the step, and a footer. The state moved to `hooks/use-cycle-wizard.ts`, and the focus rules are in `hooks/use-wizard-focus.ts`. New variant `tall` in `globals.css` |
| Stepper, step card | `molecules/stepper.tsx` rebuilt, `molecules/step-card.tsx` new, `services/wizard-steps.ts` holds the names and sentences                                                                                                                                  |
| Continue           | Checks the current step with the shared schema. `stepOfPath` now sends `anonymityThreshold` and `peerIds` to step 4; the anonymity and component errors have a place to show                                                                              |
| New cycle          | Launch Cycle: a dialog, then `createAndLaunchReviewCycle` (`services/save-review-cycle.ts`): create, then the existing launch. A refused launch opens the draft at `/edit?launch=refused` with fixed words                                                |
| Skeleton           | `CycleWizardSkeleton` has the same three boxes                                                                                                                                                                                                            |

## Decisions and departures from the images

| Decision                                           | Reason                                                                                                                                                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Save, then launch                                  | The user's answer. The API has no single call for both                                                                                                                                                  |
| The step card scrolls below 784 px                 | The user's answer. With the card in place a lower screen would give the step well under 40 percent. At 790 px it gets 39.5 percent, a little under the plan, so that the card stays on that laptop size |
| "Save as Draft", not "Save As Draft"               | The words of the whole app                                                                                                                                                                              |
| Numbers only in a stepper narrower than 56rem      | Five names broke in the middle of a word at 800 px with the sidebar open, and the current name alone did so at 375 px. A container query counts the sidebar; the card under the stepper names the step  |
| The description wraps on two lines                 | `PageHeader` keeps its copy width, as on every page. The image has one line                                                                                                                             |
| The summary lost its own "Review & Launch" heading | The step card holds it                                                                                                                                                                                  |

## Security

Audited on 2026-12-16 with `security-auditor`: `save-review-cycle.ts`, the `?launch=` handling of the edit page, and `cycle-launch-new.tsx`. No finding. The action parses its input with the shared schema; the controller of the backend holds `JwtAuthGuard` and `AdminRoleGuard` for create and launch, and the service reads only the company of the caller; the redirect path takes a `cycleId` that `idSchema` (a GUID) accepted; `?launch=` is compared with one value and never shown; the token stays in the httpOnly, `SameSite=lax` cookie. Not audited: the backend services behind the two endpoints, which did not change.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/` (`cycle-wizard`, `cycle-wizard-actions`, `cycle-manage`, `cycle-launch-new` (new), `cycle-setup-stepper`, `cycle-skeletons`, `cycle-review-summary`, `cycle-details-form`, `cycle-stages-step`, `anonymous-stages`), `hooks/` (new), `services/` (`cycle-draft`, `save-review-cycle`, `launch-confirmation`, `wizard-steps`), and the pages `review-cycles/new` and `review-cycles/[cycle-id]/edit`.

## Open items

- Runs B to L of the plan. Run B is step 1 (images 02 and 03); it also moves the fields between steps and updates `stepOfPath`.
- Step 2 still heads itself "Select Employees" under the card "Select Reviewees" (run C).
- A Select Reviewees step with nobody chosen reads as done: no rule asks for a reviewee in a draft.
- Below `pinned` a new step is shown by moving the focus to its title; check it on a real phone.

## Checks

| Command                                  | Result                                                             |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `pnpm --filter @pms/web exec vitest run` | 200 files, 2302 tests pass (before the run: 197 files, 2267 tests) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                                             |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                                          |

Each change had a failing run first: the field owners, the stepper and step card, the frame, the hidden errors, the save then launch action, the double confirm, the two pages, the skeleton, and the three defects that the browser found (the current step was unreadable in dark, its name wrapped at 375 px, and the names broke inside words at 800 px).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff. Do run B only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked.
