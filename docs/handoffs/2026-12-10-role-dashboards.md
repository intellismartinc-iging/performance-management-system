# Handoff: role dashboards with motion (2026-12-10)

## Objective

Build the Dashboard (`/`) for HR, manager, and employee from the design images of 2026-12-10: the same layout, real data, one period filter in place of the three selects, count-up numbers, animated charts built on `components/ui/chart.tsx`, card and donut hover, empty states that keep every card on screen, and a skeleton like the other modules. Plan: `docs/plans/2026-12-10-role-dashboards.md`.

## State

Built and committed on `feat/role-dashboards` for one pull request to `main`. No database schema change and no SQL.

| Check                                    | Result                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run` in `web`          | 176 files, 2010 tests pass                                                                                                                                                                                                                                                                                    |
| `pnpm typecheck`, `eslint .` in `web`    | Clean                                                                                                                                                                                                                                                                                                         |
| `pnpm build` in `web`                    | Passes; `/` is a partial prerender                                                                                                                                                                                                                                                                            |
| `pnpm test` in `backend`                 | 58 files, 1276 tests pass                                                                                                                                                                                                                                                                                     |
| `tsc --noEmit`, `pnpm lint` in `backend` | Clean                                                                                                                                                                                                                                                                                                         |
| `pnpm --filter @pms/shared-types test`   | 190 pass                                                                                                                                                                                                                                                                                                      |
| Live API, local test accounts            | HR, manager, and employee get 200 with real counts; no token 401; reversed or unknown query 400                                                                                                                                                                                                               |
| Browser, local                           | All three views in light and dark; empty period; donut hover from slice and row; 375 px without sideways scroll; Tab from the filter to a card (2 px outline) and the filter by keyboard; Continue and View Cycle open their page with no notice (employee, manager, HR); no console error on a period change |
| Skeleton                                 | The three rows sit where the real ones do. HR at 1900 by 1040: 172/90, 278/393, 686/330 px (top/height), 24 px under the board, no scroll                                                                                                                                                                     |
| Browser, after the user's second round   | Cards hold no link; bar and donut active under the pointer with the same elements and no redraw; a zero bar activates; 375 px without sideways scroll                                                                                                                                                         |

`pnpm build` in `backend` was not run: a Nest build deletes the output of a running dev server.

## Decisions

| Decision                                                                        | Reason                                                                                                                                                                                     |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| One read-only endpoint `GET /dashboards/me`                                     | The list endpoints are paged; PRD 13 wants role scope on the server                                                                                                                        |
| The account decides view, company, person, team                                 | Nothing in the request can widen the scope                                                                                                                                                 |
| Cards count active cycles; charts and the side panel also finished ones         | "Total Active Assessments"                                                                                                                                                                 |
| A cycle is in the period when evaluation start to latest deadline overlaps it   | Work is assessed after the evaluation ends                                                                                                                                                 |
| Next Actions and Upcoming Deadlines ignore the period; PIP Overview is all time | They show present work                                                                                                                                                                     |
| A "goal" is one accomplishment record                                           | Only the record has a status (PRD 7.3). "Assigned Goals" is also the PRD 15 word for operational goals, which have no endpoint: **the senior developer or the designer may overrule this** |
| "N Verified of M total" in all views                                            | The employee image says "3 Submitted" beside a Verified bar of 3                                                                                                                           |
| Department and cycle filters removed                                            | The user's request. This departs from PRD Ui-001                                                                                                                                           |
| Existing status tones for the charts                                            | A color hold; the image colors wait for the designer                                                                                                                                       |
| Count-up in CSS (`@property`), 600 ms, charts the same                          | No library; the real number stays for screen readers                                                                                                                                       |
| `useRedrawKey` on both charts                                                   | Next keeps a left page alive, so a chart did not draw again on return                                                                                                                      |
| `minPointSize` on the bars                                                      | Recharts drops the track of a zero bar without it                                                                                                                                          |

## The user's second round (2026-12-10)

- Metric cards are no longer links; hover stays.
- Donut: the tooltip was drawn under the middle text. After the designer's note (do not hide the share, blur it), the tooltip is pinned to the top corner and the share softens by 2 px (`--blur-pms-soft`) while a slice is hovered.
- Bar chart: the column or number under the pointer is active.
- Blank space under the board: the page now fills the height, and only the chart row stretches. Both lists reserve three rows.
- Found on the way: Recharts rebuilds the shapes, and would redraw them, when `Bar` or `Pie` renders anew. Both charts memoize the drawing and send the active key through `organisms/active-key.ts`.

## The period in the address (2026-12-10)

`/` showed This Quarter with no sign of it in the address. `dashboardHref` now names every period, and `DashboardFilter` writes it with `history.replaceState` on a page opened without one: no redirect and no second load.

## What differs from the plan

- The backend pure functions are tested through `dashboard.service.spec.ts`, not by separate specs.
- The web panels are `chart-panels.tsx`, `progress-panel.tsx`, and `work-panels.tsx`, with shared `panel.tsx` and `dashboard-layout.ts`; their tests are `dashboard-board.test.tsx`.
- The designer checkpoint was skipped: the user asked to build the page. The temporary preview page is deleted.

## Files

- New, `packages/shared-types`: `src/dtos/dashboard.schema.ts`, `test/dashboard.test.mjs`; `src/index.ts` exports it.
- New, `backend/src/modules/dashboard/`: module, controller and spec, `services/dashboard.service.ts` and spec, `dashboard-facts.ts`, `dashboard-counts.ts`, `dashboard-actions.ts`. `app.module.ts` imports the module. No other backend file changed.
- New, `web/src/features/dashboard/`: `api/`, `services/` (period, reader, copy, chart config), `components/`.
- New, `web/src/app/(workspace)/(dashboard)/`: `page.tsx`, `dashboard-content.tsx`, `loading.tsx`. Deleted: `(workspace)/page.tsx`.
- New, shared web: `components/atoms/count-up.tsx`, `constants/motion.ts`, `constants/card-motion.ts`, `hooks/use-redraw-key.ts`.
- Changed: `organisms/bar-chart.tsx` and `donut-chart.tsx` (rewritten on `ChartContainer`; no other page used them), `molecules/metric-card.tsx` (also used by the PIP list: its cards have no link, so they look as before), `styles/motion.css`, `types/chart.ts`, `web/DESIGN.md`.
- Docs: `api-contracts.md` 6.10, `project-structure.md`, `system-architecture.md`.

## Security Audit Report (security-auditor, read-only, 2026-12-10)

**Target environment:** TypeScript. NestJS 12 with TypeORM (PostgreSQL), Next.js 16 App Router, React 19, Zod 4. No dependency or CI file changed. No AI prompt code.

**Finding 1 (reduced after the audit, tests added)**

- **Issue:** each request read every cycle, assignment, participant, stage, report, and employee row of the company, whatever the view and period.
- **Rating:** LOW.
- **Lines:** `backend/src/modules/dashboard/services/dashboard.service.ts`, `workOf`, `companyRows`, `ownRows`, `peopleOf`.
- **Reference:** OWASP A04:2021 Insecure Design, CWE-770.
- **Now:** the reads are bounded by period and role. Cycles and stages are read first; a finished cycle outside the period contributes no assignment, participant, or report row. A manager or employee reads only their own reviews and their team; an employee reads no employee row of the company for names. Live numbers for three roles over four periods are identical before and after.
- **What remains:** HR still reads every assignment, participant, and report of the running and in-period cycles, and every employee, because its counts are made of them. Counting in SQL (`GROUP BY`) is the fix when a company is large enough to feel it.
- **Correction:** the first version of this report asked for request throttling. It already exists: `common/rate-limit` runs on every route and allows each user 300 reads a minute.

**Finding 2 (fixed after the audit, test added)**

- **Issue:** a department named like an object member (for example `constructor`) was looked up in the label table and broke the render of the HR dashboard.
- **Rating:** LOW (department names are set by HR).
- **Lines:** `web/src/features/dashboard/components/progress-panel.tsx:21`.
- **Reference:** OWASP A04:2021, CWE-20.

**Checked with no finding:** `JwtAuthGuard` (`dashboards.controller.ts:13`), strict query (`dashboard.schema.ts:7`, `controller:27`), company and person from the account only (`factsOf` and `workOf` in `dashboard.service.ts`), team limits (`dashboard-facts.ts:77-94`), no evaluator name or score, no employee name for an employee (`dashboard-actions.ts:37`), links built from validated GUIDs (`work-panels.tsx`), no `eval`, raw HTML, string-built query, or plain HTTP in the new code. A manager keeps the name of a person they assess after that person leaves the team, as the reviews list does.

**Recheck of the lines changed for Finding 1:** every new query in `workOf`, `companyRows`, `ownRows`, `peopleOf`, and `teamEvidenceOf` filters by company, or by ids that come from a company-filtered read. The one read with no cycle filter (the `others` participants in `ownRows`) takes its ids from the caller's own assignments of company cycles.

**Overall Risk Rating: LOW**

## Open items

- **Whether the senior developer agreed to Dashboard work is not confirmed.** `docs/reviews/2026-11-27-review-modules-prd-check-and-plan.md` lists it as out of scope until then.
- Designer: chart colors; the count-up feels fast (past half in the first 0.1 s).
- Not verified: reduced motion in a browser (CSS test and the Recharts default only); 768 px on the final page; the skeleton boxes for HR and manager and at 375 px; the View Cycle link of an employee (the test data had none).
- The live comparison never held a finished cycle inside or outside the period (the range meant for it returned zeros for every role), and no account with an empty team or no work. The spec covers the finished cycle; the guards for an empty list are verified by reading only.
- For a manager and HR, their own self-assessment counts in the Pending card but never shows in Next Actions, which lists only the assessment kind of the view. Ask the designer whether that is wanted.
- A zero progress row shows its badge; its empty track is faint in dark theme.
- On a very tall screen the chart row keeps growing: no maximum height is set.
- The plan proposed three pull requests. It ships as one, with a commit for each part, because the later parts need the earlier ones and the branch lives on a fork.

## Dead ends and traps

- The Next dev server served old CSS for a new arbitrary class until `app/globals.css` changed content. `touch` did not help.
- The built-in browser pane does not advance CSS animation while it is hidden.
- A `Skeleton` is a `div`: inside a `p` it causes a hydration error that only the browser showed.
- `ui/chart.tsx` styles a tick class that Recharts 3 no longer uses: `bar-chart.tsx` sets the color itself.

## Constraints

A commit credits only the user's `iging` account as co-author. The user runs all SQL.

## Opening prompt

> Read `docs/handoffs/2026-12-10-role-dashboards.md` and `docs/plans/2026-12-10-role-dashboards.md`. The role dashboards are built on `feat/role-dashboards`. Read `AGENTS.md`, run the checks in the State table, then continue with the open items I name.
