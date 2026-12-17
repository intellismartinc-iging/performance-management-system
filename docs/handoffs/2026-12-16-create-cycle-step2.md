# Handoff: cycle wizard redesign, run C (2026-12-16)

## Objective

Run C of `docs/plans/2026-12-15-create-cycle-redesign.md` (Part 3): step 2, Select Reviewees, to image 04. It follows runs A (`2026-12-16-create-cycle-shell.md`) and B (`2026-12-16-create-cycle-step1.md`).

## State

Done and uncommitted on `main` (`5bfddb1`), on top of the uncommitted work of runs A and B. Stay on `main`: the user wants no branch. Commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only (nothing saved, the register showed no new cycle), with 19 employees: step 2 at 1440x900 in light and dark, 1280x800 in light, and 375 px in light and dark; select all, a box toggled with the keyboard, the department filter, a search with no match, Clear Filters, and page 2 from the bottom of the step. The browser console had no error.

Not verified: a real save or launch, a pick in the position filter (no test or browser check picks one; it runs the same code as the department filter), a screen reader, Firefox, and Safari.

## What changed

| Part                          | Change                                                                                                                                                                                                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 2                        | `participant-selection.tsx` (59 lines, from 233) is a `FilteredTable`: search, All Departments, All Positions, the table with a box on each row and in the heading, and the pager in the card. Columns: Employee, Department, Position, Manager. It has no heading of its own: the step card has it |
| Shared table                  | `filtered-table.tsx` takes an optional `selection` and passes it to `DataTable`                                                                                                                                                                                                                     |
| Selection boxes               | `data-table.tsx`: 44 px to touch, and "Select all" on screen on a phone. `ui/checkbox.tsx`: a dash for a partial selection. It showed a check, so a page with some rows selected read as all selected                                                                                               |
| Pager scroll (a bug of run A) | On a screen 784 px high or more the step scrolls in an inner box, so a new page did not show from its top. The box carries `data-slot="pinned-body"`, and `listing-pagination.tsx` scrolls every such box around it to its top                                                                      |
| Words                         | "reviewee" in the removed-people notice of the wizard and in the launch dialog                                                                                                                                                                                                                      |

## Decisions and departures from the image

| Decision                                                                            | Reason                                                                                                                           |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| "N selected" stands above the toolbar, also at 0                                    | A selection on another page or behind a filter is invisible otherwise, and a line that appears on the first tick moves the table |
| "Clear Filters" shows only while a filter or a search is active                     | As in every other list                                                                                                           |
| Select all takes the rows of the current page                                       | The `DataTable` behavior. It keeps the choices of other pages. For every employee, raise the page size to 50 or go page by page  |
| Search, filters, and page stay between steps and into a later cycle, until a reload | `useListMemory`, as on every list. The toolbar shows them                                                                        |
| The pager scrolls with the step                                                     | As in the other lists                                                                                                            |
| Manager from `managerName`                                                          | The options carry it. The plan says to build it from `managerId`                                                                 |
| No Employee ID column                                                               | The image has four columns. The search never looked in the ID                                                                    |

## For runs D to F

- The word for a person of a cycle is now "Reviewee". Steps 3, 4, and 5 still say "participant": rename them when you rewrite them.
- Messages that the backend writes (readiness) still say "participant". No run changes the backend words.

## Not changed

- Continue with no reviewee moves to step 3 and shows step 2 as done, because the shared schema allows an empty draft. The launch refuses it. A fix would be its own check in `goOn` and `invalidSteps`; a schema rule would block Save As Draft. The plan that the user approved lists this as not changed.
- In dark, a selected row takes `--muted`, a neutral gray that stands apart from the blue of the theme. It is the token of every table hover. Ask the designer before you change it.

## Security

No new action, endpoint, input, or dependency. The search and the filters run in the browser on the employee list that the page already held; the server checks of the save are unchanged. Reviewed by the diff: no finding. Overall risk: none.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/participant-selection`, `components/cycle-wizard`, `components/cycle-wizard-notices`, `services/launch-confirmation`. Shared list components that every list uses: `organisms/data-table`, `organisms/filtered-table`, `molecules/listing-pagination`, `ui/checkbox`. No list other than step 2 passes `selection`.

## Open items

- Runs D to L of the plan. Run D is step 3 (images 05 to 07).
- Run E: the shared schema requires a verification deadline, so ask the user before you hide its block for a cycle without goals (see the handoff of run B).
- Runs A, B, and C share files and are not committed.

## Checks

| Command                                  | Result                                         |
| ---------------------------------------- | ---------------------------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 203 files, 2333 tests pass (after run B: 2323) |
| `pnpm lint`, `pnpm typecheck`            | exit 0                                         |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages                      |

Each change had a failing run first: step 2 (11 failed), the touch target and phone words (2 failed), the pager and the scroll box (2 failed), the word "reviewee" (4 failed), and the dash (1 failed).

## Prompt to continue

> Read `AGENTS.md`, `docs/plans/2026-12-15-create-cycle-redesign.md`, then this handoff and those of runs A and B. Do run D only, by the prompt in `.claude/prompts/create-cycle-redesign.md`. The work is uncommitted on `main`; do not commit until asked, and create no branch.
