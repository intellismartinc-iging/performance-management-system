# Handoff: cycle redesign, run K, the wrap-up of the layout (2026-12-16)

## Objective

Run K of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 8): check runs A to J together, mostly in a browser, and record what is and is not verified. This is the file to read first; each run keeps its own handoff with its decisions.

## State

Runs A to K are done and uncommitted on `main` (`5bfddb1`), together with `2026-12-16-review-stage-highlight-and-tunnel.md`. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks. Run L (Part V, the visibility matrix) is not started: it waits for the answers of section 6 of the plan.

Run K changed no application code. The browser pass found no defect to fix.

| Run    | Part                     | Handoff                                           |
| ------ | ------------------------ | ------------------------------------------------- |
| A      | Shell, stepper, footer   | `2026-12-16-create-cycle-shell.md`                |
| B to D | Steps 1 to 3             | `2026-12-16-create-cycle-step1.md` to `-step3.md` |
| E, F   | Steps 4 and 5, the toast | `2026-12-16-create-cycle-step4.md`, `-step5.md`   |
| G      | Cycles register          | `2026-12-16-cycles-register.md`                   |
| H      | Cycle Details            | `2026-12-16-cycle-details.md`                     |
| I      | PIP list                 | `2026-12-16-pip-list.md`                          |
| J      | Review Status chart      | `2026-12-16-review-chart-gap.md`                  |

## What the browser pass of run K saw

HR on localhost, read only. No console error and no sideways page scroll on any page listed.

| Page                                                                                                          | Seen                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| New cycle                                                                                                     | All five steps filled in the browser and not saved. The leave dialog on the back link. The position filter (4 Software Engineers). Peer card, peer dialog, auto-assign, and upward card in dark. Step 5: the line under "Position Template Assignments" and "No component is chosen." Step 1 at 375 px in light, step 5 at 375 px in dark, 1280x720 (the card scrolls with the step) |
| Edit of a saved draft                                                                                         | Two drafts, all steps. Both have blockers, so step 5 lists them with their "Fix in" buttons, and Schedule Cycle and Launch Cycle are disabled                                                                                                                                                                                                                                        |
| Cycles register                                                                                               | 1440 px light and 375 px light; every heading sorts; each status of the filter ("Scheduled" matches nothing: there is none); the page header stays while the rows scroll                                                                                                                                                                                                             |
| Cycle Details                                                                                                 | Five tabs of an active, a completed, and a cancelled cycle at 1440 px in dark, of the completed one also at 375 px in dark; the reopen dialog opened and closed with Escape                                                                                                                                                                                                          |
| PIP                                                                                                           | 375 px in dark                                                                                                                                                                                                                                                                                                                                                                       |
| Dashboard                                                                                                     | The donut at 375 px in light                                                                                                                                                                                                                                                                                                                                                         |
| Goals, My Team, Reviews, Results, KPI and behavioral templates, 202 Files, Employees, Reports, PIP enrollment | Open at 1440 px in light                                                                                                                                                                                                                                                                                                                                                             |

Steps 1 to 5 were set beside images 02, 04, 05, 08, and 12. The differences seen are recorded ones: Description and the accomplishment deadline are optional, and Review Type starts as Standard (rows 2, 3, and 4 of section 5 of the plan); "Clear Filters" shows only with a filter, and the pager scrolls with the step (handoff of run C); step 3 counts itself as 3 of 5 where image 05 prints 2 (row 11). The other images were compared in their own runs only.

## Not verified

- The refused save in a browser (a field emptied, then Save as Draft jumps to its step). The permission check of the agent refused the click, because a click on Save can write. The test "opens the step that owns the first problem, and shows the message there, when the draft breaks a rule" in `cycle-wizard.test.tsx` proves it, with the cycle name, and asserts that nothing is sent. A person can try it in a minute.
- A real save, launch, schedule, and the toast. A saved draft with no blocker, so an enabled Launch Cycle in edit mode. A saved draft with peers. A scheduled cycle.
- The manager and employee views of the dashboard and the PIP list (no such account; the user kept run K to HR).
- A peer or upward cell menu and an upward column in Cycle Details.
- The loading states in a browser, reduced motion with the system setting, a screen reader, Firefox, and Safari.

## Corrections to earlier handoffs

- `2026-12-16-cycles-register.md` says that the Goals pages read the same tone map, and lists an Active pill on a Goals page as unverified. There is no such pill: the Goals table and the accomplishment page show a cycle pill only when the cycle is not active (`accomplishments-table.tsx`, `accomplishment-summary.tsx`). The green Active tone shows nowhere on the Goals pages.
- The search and filter test of the PIP list that failed once in run I did not fail again in the full runs of runs J and K.

## Known and left

| Item                                                                                                                                 | Why                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| On a phone, the sort buttons stand over about four lines above the rows (register, PIP, templates); the loading state holds one line | Shared by those lists. Change it when the designer asks |
| The readiness issue "has no manager assigned yet" opens step 4, where nothing can fix it                                             | For the senior developer; it was so before run F        |
| `cycle-draft.ts` is over 300 lines                                                                                                   | Split only when asked                                   |

## Questions for the designer

1. The order of Peer and Manager in step 4, the place of the anonymity minimum, and the look of the Upward card (no image).
2. The sentences of the step cards, and the line under "Cycle Details".
3. The colors of the rating pills, and of the PIP pills against image 26 (Active blue, Completed green).
4. "Manual" against "Manual enrollment" in the PIP list.
5. The lock of Locked in the donut legend: faint at the size of the dot. A second gray would be the designer's choice.
6. A selected row in dark takes the neutral gray of the table hover.
7. Cycles Active is green (the user chose it); confirm.
8. With no component chosen, the Evaluation Weighting card of step 5 shows only its heading. It is reached only by unchecking both, and step 3 is then refused. What should the card say, if anything?

## Security

A scan of the changed `web/src` files of runs A to J: no raw HTML, `eval`, storage, cookie, or new request. One link opens a new tab (the template preview) with `rel="noopener noreferrer"`. `next.config.ts` allows the origin `localhost:3000` for Server Actions in the development server only, for the dev tunnel; a build trusts no other origin. No backend, shared-types, or database change. Each run holds its own review. No finding. Overall risk: none.

The class of the run J crash (a component handed from a Server Component to a Client Component): `chart-config` now reaches the donut from a client module; `MetricCard` `icon` is passed by `cycle-overview.tsx`, which is in the client graph of `cycle-details.tsx`; `SectionCard` is not a client module. Every page above opened in the browser.

## Modules of the senior developer changed in the uncommitted work on `main`

`review-cycles` (wizard, register, Cycle Details, their skeletons and services); PIP (`staff-plan-list`, `pip-list-skeleton`); the dashboard (`chart-config`, `chart-panels`); shared components (`data-table`, `filtered-table`, the two table skeletons, `filter-bar`, `listing-pagination`, `metric-card`, `stepper`, `donut-chart`), and the cycle tone in `domain-labels`. From a separate request, not the redesign runs (`2026-12-16-review-stage-highlight-and-tunnel.md`): Review Details (the active stage mark) and `next.config.ts`.

## Checks

| Command                                  | Result                     |
| ---------------------------------------- | -------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 221 files, 2655 tests pass |
| `pnpm lint`, `pnpm typecheck`            | exit 0                     |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages  |

No code changed, so run K has no failing run.

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff. Runs A to K are done and uncommitted on `main`; commit only when the user asks, with the two co-author lines, and create no branch. Run L starts only after the questions of section 6 of the plan are answered.
