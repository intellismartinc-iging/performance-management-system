# PIP and notice pages send less to the browser

## State

Uncommitted on `feat/pip-nte-history`. This closes the two Low findings of the [December 14 handoff](2026-12-14-pip-nte-history.md). It also gives the PIP record and form pages one scroll box on a phone. Web only: no backend, contract, schema, or dependency change. PIP and 202 Files are owned by the senior developer.

## Objective

A client prop travels in the page payload, drawn or not. Two places handed client components more than they draw.

## What changed

The allowed fields come from a schema, so a field added later stays on the server until someone names it.

| Finding                                                                                                                         | Fix                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The notice dialog received `issuedBy`, the employee id of the issuer                                                            | Both `NoticeDialog` call sites parse the notice with `nteNoticeForSubjectSchema` (`employee-file-content.tsx`, `202-files/files-content.tsx`). HR still reads the issuer name, resolved on the server       |
| The PIP coverage panel and week forms received whole source rows: `frozenActual`, `frozenTarget`, `score`, `matrixCriteriaJson` | New `features/pip/services/source-facts.ts` names six fields. `staff-planning.tsx` and `planning-page-content.tsx` parse with it, and `PlanningPanel`, `PlanPlanningForm`, `AddWeekPageForm` take that type |

`PlanDetail` still reads whole rows: it renders on the server and sends text.

The PIP record page and form pages limited their height and scrolled their body at every width, so a phone showed a scroll box inside the page. `PIP_FORM_PAGE_CLASS` and `PIP_FORM_BODY_CLASS` now do both only under the `pinned:` variant (wide and tall enough): elsewhere the page scrolls as one. `plan-record.tsx` and the form skeletons share the classes. Two tests in `pip-planning.test.tsx` hold this.

The main button of a form page sits in its head, so on a phone it now scrolls away with the head, and the user scrolls up to press it.

## Files

- Added: `web/src/features/pip/services/source-facts.ts`, `web/tests/utils/payload.ts`, `web/tests/unit/pip-source-facts.test.ts`.
- Modified: the two 202 Files call sites, `staff-planning.tsx`, `planning-page-content.tsx`, `planning-panel.tsx`, `plan-planning-form.tsx`, `add-week-page-form.tsx`, and `plan-record.tsx`, `pip-form-page.tsx`, and the tests `employee-files-records`, `employee-files-page`, `pip-pages`, `pip-planning`.

`payloadOf(tree, serverOnly)` turns the element tree of a server component into the text of its client props. Name a server component in `serverOnly` to skip its own props and keep the elements handed through it.

It reads the returned tree only: it renders no server component and calls no render prop. Client elements made inside `PlanDetail`, such as what `weekActions` returns, are covered by the production payload read, not by these tests.

## Verification

| Check                                   | Result                                                                                                                                                                                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Red runs                                | Five cases failed before the fix (three notice, two PIP). The PIP pair failed again with the fix reverted. The allowlist guard in `pip-source-facts.test.ts` fails when `score` is added to the list. Each scroll case failed before its fix |
| `pnpm --filter @pms/web test`           | 2,155 tests pass across 192 files                                                                                                                                                                                                            |
| Web `lint`, `typecheck`, `build`        | Pass                                                                                                                                                                                                                                         |
| Production payload, before              | Manager on the plan and add week pages: `frozenActual`, `frozenTarget`, `matrixCriteriaJson` present. HR on the own notice: `issuedBy` present                                                                                               |
| Production payload, after               | None of these present. Coverage still lists its indicator                                                                                                                                                                                    |
| Scroll boxes, active plan, dev server   | 375 by 812: the workspace only, to the end of the plan, no sideways scroll, History drawer opens. 1440 by 900: the plan body only, header in place. 1280 by 600: the workspace only                                                          |
| Scroll boxes, add week page, dev server | 375 by 812 and 1280 by 600: the workspace only. 1440 by 900: the form body only, head in place, last field reachable. The enrollment form fits at 375 by 812 and 1440 by 900                                                                 |

The payload was read with `fetch` on a temporary `next start` on port 3100, stopped afterwards. No record was written and no own notice was opened.

## Open

- The planning page was not measured: no plan awaits planning. It shares the classes of the other form pages.
- Checked by tests only: HR still reads the issuer name on the notice of another employee, and the week forms list their indicators. The live add week page lists none, as expected: its one source is already covered.
- Not seen in a browser, for lack of records: a draft plan, a plan awaiting planning, the "KPI x / 5" row, and the notice history panel. Component tests cover the plan states and the row.
- The manager and employee answer of `GET /nte-notices/{id}` was not checked for `issuedBy`; the call site parses it either way.

## Continue from here

> Continue on `feat/pip-nte-history`. Read `AGENTS.md` and the December 14 and 15 handoffs. The work is uncommitted. Take the open items only when asked.
