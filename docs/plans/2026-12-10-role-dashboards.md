# Implementation Plan: Role dashboards with motion

**Spec reference:** no file in `docs/specs/`. The spec is the five images of 2026-12-10 (HR, manager, employee, the three filters, the period menu), the requests with them, and PRD section 13 (Ui-001, Ui-002).

**State:** built on 2026-12-10, after the designer checkpoint was skipped at the user's request. The handoff `docs/handoffs/2026-12-10-role-dashboards.md` holds the results and what differs from these tasks.

## Answer for the designer: do the charts animate by themselves?

| Part                                 | Animates today by itself?                                                                                                        | What the plan does                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Bar chart and donut (Recharts 3.8.0) | Yes. `isAnimationActive` defaults to `"auto"`, which also respects reduced motion. Bar: 400 ms. Pie: 1500 ms after a 400 ms wait | Sets both to 600 ms with no wait, so they match the numbers |
| `components/ui/chart.tsx`            | It adds no animation of its own. It gives the theme colors and the tooltip                                                       | Both charts move onto it                                    |
| Numbers, progress bars, cards        | No                                                                                                                               | New CSS motion                                              |

`organisms/bar-chart.tsx` and `organisms/donut-chart.tsx` do not use `ChartContainer` today, and no page imports them. The plan rewrites them in place.

## The user's answers (2026-12-10)

| #   | Question                                 | Answer                                                                                                                                                                               |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Endpoint now, or UI first on sample data | Endpoint included. The review plan of 2026-11-27 lists Dashboard as out of scope until the senior developer says otherwise: whether the senior developer agrees is **not confirmed** |
| 2   | Chart colors                             | The existing tones until the designer approves new ones                                                                                                                              |
| 3   | Motion density                           | The data draw and the card hover, plus one entrance of the dashboard                                                                                                                 |
| 4   | Employee "Goals"                         | Follow the PRD and the sources of truth in `docs/`                                                                                                                                   |

## What the sources say about "Goals"

| Source                                 | Says                                                                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| PRD 13.4 and Ui-002                    | Dashboard work is draft, submitted, returned, and verified: the statuses of KPI work                                          |
| PRD 7.3 and the domain model           | The status belongs to the `Accomplishment` (one per cycle and employee). Its indicators are the `GoalIndicator` records       |
| The Goals page (`indicator-table.tsx`) | Each indicator shows the status of its report                                                                                 |
| PRD 15                                 | "Assigned Goals" also names operational goals, which are separate from KPI work. Their tables exist; no endpoint or page does |

**Reading:** in every view a goal on the dashboard is one accomplishment record (a goal report: one per cycle and employee), because the record is what holds a status. So Total Assigned Goals, Pending Goals, the three goal charts, and Goal Accomplishment progress all count records, in one unit.

Two points for the senior developer or the designer, who can overrule this:

- The PRD does not define the card. "Total Assigned Goals" can be read as the number of KPI indicators; indicators have no status of their own, so Pending Goals and the chart cannot split them honestly.
- "Assigned Goals" is also the PRD 15 term for operational goals, so the card title can be read that way. Operational goals have no endpoint or page, and are not counted.

## Blast radius and ownership

| Area                    | Change                                                                                                                                | Risk                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `packages/shared-types` | One new contract file and its export                                                                                                  | Web and backend read `dist/`: rebuild             |
| `backend`               | One new read-only module; one line in `app.module.ts`. Existing services are not edited, only their exported functions are called     | A scope mistake would show counts of other people |
| `web`                   | `/` moves into a `(dashboard)` route group; `MetricCard` (also used by the PIP list), both chart organisms, `motion.css`, `DESIGN.md` | The PIP list cards change with `MetricCard`       |
| Database                | None. No schema change, no SQL                                                                                                        | None                                              |

`.github/CODEOWNERS` and `docs/workspace-blueprint.md` give every path to both developers. No developer owns a dashboard module yet.

**Three pull requests** (PR 23 held about 170 files). The build order is phases A, B, C, D, with the designer checkpoint at the end of B. PR 1 is phases A and C (contract and backend) and merges first. PR 2 is phase B (motion, `CountUp`, `MetricCard`, charts). PR 3 is phase D (the page).

## Decisions

| #   | Decision                                                                                                                                                                                                                       | Reason                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| D1  | Data from one read-only endpoint, `GET /dashboards/me` (plural noun, no verb)                                                                                                                                                  | The list endpoints are paged, and PRD 13 wants counts scoped by role on the server          |
| D2  | One filter: This Month, This Quarter (default), This Year, Custom Range. No department or cycle filter                                                                                                                         | The request. It departs from PRD Ui-001: say so in the PR                                   |
| D3  | A cycle is in the period when its window overlaps it. The window runs from `evaluationStart` to the latest of `evaluationEnd`, `verificationDeadline`, and its assignment deadlines                                            | An evaluation that ends in one quarter is assessed in the next                              |
| D4  | Next Actions and Upcoming Deadlines ignore the period. PIP Overview does too and says "All time"                                                                                                                               | They show present work                                                                      |
| D5  | The account role picks the view (`ADMIN` HR, `MANAGER` manager, `USER` employee), as the menu does                                                                                                                             | One role source                                                                             |
| D6  | The count-up is CSS only (`@property`), with no JavaScript and no library                                                                                                                                                      | Works in a Server Component and keeps the real number for screen readers                    |
| D7  | **One signature moment:** count-up, chart draw, and bar growth start together and last 600 ms. Card hover uses the 150 ms token. Rows only tint. One entrance for the whole dashboard (fade and 8 px rise, 240 ms, no stagger) | The user's answer 3. `motion-basics.md`: one entrance per section, one signature per screen |
| D8  | Cards that lead somewhere lift on hover. Panels only gain a ring and a shadow                                                                                                                                                  | A lift promises a click                                                                     |

## How the charts follow `chart.tsx`

| From `chart.tsx`                              | Bar                                                                                         | Donut                                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `ChartContainer` with a `ChartConfig`         | Yes. Its `aspect-video` is replaced by a fixed height, so the skeleton height still matches | Yes, same                                                                                                    |
| Fills as `var(--color-<key>)` from the config | Yes (not `REVIEW_TONE_ACCENT_COLOR` in the component)                                       | Yes                                                                                                          |
| `ChartTooltip` and `ChartTooltipContent`      | Yes                                                                                         | Yes                                                                                                          |
| `ChartLegend` and `ChartLegendContent`        | Not needed: the axis names the bars                                                         | Not used: `ChartLegendContent` shows no counts, and the image has counts. The legend stays a list of its own |

Colors until the designer approves new ones, all existing tokens: goals follow `ACCOMPLISHMENT_STATUS_TONES`. Review slices follow `EVALUATION_STATUS_TONES`, except Not Started, which takes `--pms-divider` so it differs from Locked; Overdue takes the alert tone. Progress bars use `--primary`. Every slice and bar has its word and its number.

## Counting rules

Terms: **launched cycles** are `active` and `completed` cycles in the period. **Done** is `submitted` or `completed`. **Overdue** is the existing `isOverdue` of `reviews.service.ts`. Metric cards count **active** cycles only. Charts and the side panel count launched cycles.

| Block            | HR (company)                                                                                                 | Manager                                                                                   | Employee                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card 1           | Total Active Assessments: all assignments                                                                    | Total Assigned Assessments: I am the evaluator                                            | Total Assigned Goals: my accomplishment records                                                                                                         |
| Card 2           | Pending: not done, not overdue                                                                               | Pending: mine, not done, not overdue                                                      | Pending Goals: my `draft` and `returned` records                                                                                                        |
| Card 3           | Overdue                                                                                                      | Awaiting KPI Verification: team records `submitted`                                       | Pending Assessments: I answer, not done, not overdue                                                                                                    |
| Card 4           | Completed: done                                                                                              | Overdue: my overdue assessments plus team records `submitted` past `verificationDeadline` | Overdue Assessments: mine                                                                                                                               |
| Goal bars        | All records by status                                                                                        | Team records                                                                              | My records                                                                                                                                              |
| Donut slices     | All assignments by stored state (5 slices)                                                                   | Subject is in my team; overdue ones move to an Overdue slice (6)                          | I am the evaluator; same 6 slices                                                                                                                       |
| Side panel       | Completion by department: done of total; "No assignments" for none. Five departments, most assignments first | PIP Overview, all time                                                                    | My Overall Progress: Goal Accomplishment (verified of my records), Self-Assessment, Behavioral-Assessment (done of mine of type `behavioral` or `both`) |
| Next Actions (3) | My open HR assessments; draft cycles ("Complete Review Cycle Setup")                                         | Records I can verify; my open manager assessments                                         | My `draft` or `returned` records; my open self-assessments                                                                                              |
| Deadlines (3)    | Deadlines of my open assessments                                                                             | Verification and manager assessment deadlines                                             | Accomplishment and self-assessment deadlines                                                                                                            |

- Goal chart headline: verified divided by all records, then "N Verified of M total". The employee image says "3 Submitted" beside a Verified bar of 3: the plan reads it as "Verified".
- Donut center: done divided by all. This matches the images (9 of 18 is 50%).
- The HR image has no Overdue row in the donut: the plan follows the image.
- "My Review Status" counts the assessments I answer.
- PIP rows: Awaiting Planning (`awaiting_planning` and `draft`), Active, Completed (no excluded source), Completed with Exclusions (`completed` with an `exclusionReason`), Not Met, Cancelled.
- Percentages round to whole numbers. A zero total shows no percentage (see the next section), never `NaN`.
- Action button: "Continue" when the work can be done now, else "View Cycle".

## Empty, zero, and error states

The layout is the one of the design images, with the single period filter. **Every card, panel, and list is always on screen**; an empty one says so in its own box (the user, 2026-12-10).

| Block                                         | With nothing to count                                                                                                      |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Metric cards                                  | `0`, still a link                                                                                                          |
| Goal status panel (total 0)                   | Title stays; "No goal reports in this period." in the body                                                                 |
| Review status panel (total 0)                 | Title stays; "No assessments in this period." in the body                                                                  |
| A chart with a total above 0                  | Drawn as usual; a single zero stays visible, as "Overdue 0" in the images                                                  |
| Department completion (HR)                    | A department with no assignments keeps its row and says "No assignments". With no department at all: "No departments yet." |
| PIP Overview and My Overall Progress          | Their rows are always listed; a row with a total of 0 says "No assignments"                                                |
| Next Actions                                  | Title stays; "You have no actions right now."                                                                              |
| Upcoming Deadlines                            | Title stays; "No upcoming deadlines."                                                                                      |
| The read failed or the account has no company | A `DashboardNotice` alert under the header. No cards, no zeros                                                             |

An empty panel keeps the height of a full one, so a change of period does not move the page.

## Changes after the first build (the user, 2026-12-10)

- D8 no longer applies: the metric cards are not links. They keep the ring and shadow on hover, and nothing lifts.
- The bar chart has an active bar like the donut. The donut tooltip sits in the top corner and the middle share blurs by 2 px; it is never hidden.
- The dashboard fills the height of the screen: only the chart row stretches.

## Global constraints

- **Real data only.** Every number, name, and date on the real dashboard comes from `GET /dashboards/me`. The preview page and its sample numbers are temporary: task 22 deletes them, and no sample value ships. A database with no work for the period shows the empty states, not examples.
- TypeScript strict, Next.js 16 with `cacheComponents` and `reactCompiler` (read `node_modules/next/dist/docs/` first), Tailwind 4, Recharts 3.8.0. No new dependency.
- Test first: red run, then green run, for every task.
- Components read tokens. A new duration or color goes into CSS first. The designer palette is not edited.
- Motion moves only `transform`, `translate`, `scale`, and `opacity`; every utility handles `prefers-reduced-motion`. A transition names its properties.
- Status words come from `constants/domain-labels.ts`.
- Files under 250 lines. No barrel files.
- No branch, commit, or push until the user says. A commit credits only `iging` as co-author.
- No database connection and no seed. The user runs all SQL.

## Tasks

### Phase A: contract (pull request 1)

- [x] **1. Dashboard contract**
  - **Files:** `packages/shared-types/src/dtos/dashboard.schema.ts`, `packages/shared-types/src/index.ts`, `packages/shared-types/test/dashboard.test.mjs`
  - **Task:** `dashboardQuerySchema` (strict `{ from, to }` days, `from <= to`) and `dashboardDtoSchema`: `view`; `metrics` (four `{ key, value }`); `goalStatus` (four counts); `reviewStatus` (five states plus `overdue`); `progress` (`{ key, done, total }[]`); `nextActions` (up to 3: `kind`, `targetId`, `subjectName`, `subjectCode`, `goalCount`, `cycleName`, `dueDate`, `isOpen`); `deadlines` (up to 3: `kind`, `cycleName`, `dueDate`).
  - **Verify:** `pnpm --filter @pms/shared-types test`, then `pnpm build:packages`

### Phase B: motion and charts on sample data (pull request 2)

- [x] **2. Motion utilities**
  - **Files:** `web/src/styles/motion.css`, `web/tests/unit/dashboard-motion.test.ts`
  - **Task:** token `--pms-motion-data: 600ms`; `@property --pms-count` (`<integer>`); utilities `count-up` and `grow-x` (scale from 0, origin left). Reduced motion: the final value, at once.
  - **Verify:** `pnpm --dir web test tests/unit/dashboard-motion.test.ts`
- [x] **3. CountUp atom**
  - **Files:** `web/src/components/atoms/count-up.tsx`, `web/tests/component/count-up.test.tsx`
  - **Task:** `CountUp({ value, suffix })`: the real number in `sr-only` text; an `aria-hidden` span that draws the counter and the suffix; `tabular-nums`. Integers only.
  - **Verify:** `pnpm --dir web test tests/component/count-up.test.tsx`
- [x] **4. Metric card hover**
  - **Files:** `web/src/components/molecules/metric-card.tsx`, `web/tests/component/metric-card.test.tsx`
  - **Task:** `value` accepts a node. A linked card gets `transition-[translate,box-shadow]` over `--pms-motion-tooltip`, `hover:shadow-pms-float`, a ring in `--primary`, `motion-safe:hover:-translate-y-0.5`, the global focus outline, and no underline. The PIP list tests stay green.
  - **Verify:** `pnpm --dir web test tests/component/metric-card.test.tsx`
- [x] **5. Chart configs**
  - **Files:** `web/src/features/dashboard/services/chart-config.ts`, `web/tests/unit/dashboard-chart-config.test.ts`
  - **Task:** two `ChartConfig` objects: words from `domain-labels.ts`, colors from the existing tokens above; the 600 ms constant that the test keeps equal to `--pms-motion-data`.
  - **Verify:** `pnpm --dir web test tests/unit/dashboard-chart-config.test.ts`
- [x] **6. Bar chart on `ChartContainer`**
  - **Files:** `web/src/components/organisms/bar-chart.tsx`, `web/tests/component/bar-chart.test.tsx`
  - **Task:** the table above; a track behind each bar; the values as a `CountUp` row; `animationDuration` 600, `animationBegin` 0. Keep the screen reader sentence and the skeleton.
  - **Verify:** `pnpm --dir web test tests/component/bar-chart.test.tsx`
- [x] **7. Donut chart on `ChartContainer`**
  - **Files:** `web/src/components/organisms/donut-chart.tsx`, `web/tests/component/donut-chart.test.tsx`
  - **Task:** as task 6; center `CountUp` with "Completed"; legend at the right from 48rem and below on narrow screens, each count a `CountUp`; a zero total is the empty state of its panel (task 19), so the chart is not drawn.
  - **Verify:** `pnpm --dir web test tests/component/donut-chart.test.tsx`
- [x] **7b. Donut slice becomes active on hover** (asked on 2026-12-10)
  - **Files:** `web/src/components/organisms/donut-chart.tsx`, `web/tests/component/donut-chart.test.tsx`
  - **Task:** the slice under the pointer grows 6 px outward and the others fade a little; its legend row is highlighted. A legend row under the pointer activates its slice too. Leaving restores all. Recharts 3.8 draws it through the `shape` prop of `Pie`; the outer radius drops from 100% so the grown slice is not cut. The tooltip stays. A tap does the same on touch, and nothing shows only on hover: the counts are already in the legend.
  - **Verify:** `pnpm --dir web test tests/component/donut-chart.test.tsx`, then the pointer in the browser
- [ ] **8. Designer checkpoint** (skipped: the user asked to build the page)
  - **Files:** a temporary `web/src/app/(workspace)/dashboard-preview/page.tsx` with sample data, deleted after approval and never committed
  - **Task:** the designer sees the count-up, both charts, and the card hover before more is built on them.

**What Phase A and B changed from the tasks above**

- Each next action also carries `cycleId`, for the "View Cycle" link.
- The 600 ms constant lives in `web/src/constants/motion.ts`, not in the feature, because the shared charts read it. Card hover classes live in `web/src/constants/card-motion.ts`.
- `web/src/hooks/use-redraw-key.ts` is new: without it a chart did not draw again after a return from another page, while the numbers did.
- The donut legend moves beside the ring from a container width of 18rem, not a screen width of 48rem.
- The bar names set their own color: `ui/chart.tsx` misses them with Recharts 3.8.0.

### Phase C: backend (pull request 1)

- [x] **9. Period window and cards**
  - **Files:** `backend/src/modules/dashboard/services/dashboard-cards.ts`, `dashboard-cards.spec.ts`
  - **Task:** pure functions for D3 and the four cards of each role. Test the first and last day of a period in Manila.
  - **Verify:** `pnpm --dir backend test src/modules/dashboard/services/dashboard-cards.spec.ts`
- [x] **10. Chart and panel counts**
  - **Files:** `backend/src/modules/dashboard/services/dashboard-counts.ts`, `dashboard-counts.spec.ts`
  - **Task:** goal status by record (activation opens one for each goal participant), review status, department, PIP, and overall progress, with a zero total for each.
  - **Verify:** `pnpm --dir backend test src/modules/dashboard/services/dashboard-counts.spec.ts`
- [x] **11. Actions and deadlines**
  - **Files:** `backend/src/modules/dashboard/services/dashboard-actions.ts`, `dashboard-actions.spec.ts`
  - **Task:** earliest due first, overdue included in actions, today or later in deadlines, at most three, `permissionsOf` for "can verify".
  - **Verify:** `pnpm --dir backend test src/modules/dashboard/services/dashboard-actions.spec.ts`
- [x] **12. Scope: employee**
  - **Files:** `backend/src/modules/dashboard/services/dashboard.service.ts`, `dashboard.service.spec.ts`
  - **Task:** `viewerOf`, the role code from `UserRole`, company filter on every read, a fixed number of queries. Tests: nothing of another person, no evaluator name, no cancelled cycle, zeros without an employee GUID.
  - **Verify:** `pnpm --dir backend test src/modules/dashboard/services/dashboard.service.spec.ts`
- [x] **13. Scope: manager**
  - **Files:** the two files of task 12
  - **Task:** `currentTeamOf`, `accessOf` for PIP. Tests: only the current team, no former member, never the manager's own plan as team data.
  - **Verify:** the command of task 12
- [x] **14. Scope: HR**
  - **Files:** the two files of task 12
  - **Task:** the company set and the departments. Test: nothing of another company.
  - **Verify:** the command of task 12
- [x] **15. Endpoint**
  - **Files:** `backend/src/modules/dashboard/controllers/dashboards.controller.ts`, `dashboard.module.ts`, `backend/src/app.module.ts`, `dashboards.controller.spec.ts`
  - **Task:** `GET /dashboards/me?from&to` behind `JwtAuthGuard`; a bad or unknown key answers 400; Swagger notes.
  - **Verify:** `pnpm --dir backend test src/modules/dashboard`, `pnpm --dir backend lint`

### Phase D: page (pull request 3)

- [x] **16. Period rules**
  - **Files:** `web/src/features/dashboard/services/dashboard-period.ts`, `web/tests/unit/dashboard-period.test.ts`
  - **Task:** read `?period=&from=&to=`; presets count from `workspaceDay`; a bad or reversed range falls back to This Quarter.
  - **Verify:** `pnpm --dir web test tests/unit/dashboard-period.test.ts`
- [x] **17. Request and reader**
  - **Files:** `web/src/features/dashboard/api/dashboard-requests.ts`, `services/dashboard-reader.ts`, `web/tests/unit/dashboard-reader.test.ts`
  - **Task:** `getAuthorized`, `readApi`, `dashboardDtoSchema`, as `pip-reader.ts` does.
  - **Verify:** `pnpm --dir web test tests/unit/dashboard-reader.test.ts`
- [x] **18. Period filter**
  - **Files:** `web/src/features/dashboard/components/dashboard-filter.tsx`, `web/tests/component/dashboard-filter.test.tsx`
  - **Task:** one `Select` that shows the item only; Custom Range adds `DateRangeField`; the choice goes to the address.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-filter.test.tsx`
- [x] **19. Chart panels**
  - **Files:** `web/src/features/dashboard/components/goal-status-panel.tsx`, `review-status-panel.tsx`, `web/tests/component/dashboard-chart-panels.test.tsx`
  - **Task:** titles per role, headline, and the empty states above. Tests: total 0 shows the sentence and no chart or percentage; one zero slice stays in the legend.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-chart-panels.test.tsx`
- [x] **20. Progress panel**
  - **Files:** `web/src/features/dashboard/components/progress-panel.tsx`, `web/tests/component/dashboard-progress-panel.test.tsx`
  - **Task:** department, PIP, and overall rows with `ui/progress` and `grow-x`; "View All" goes to `/reviews`, or `/pip` for the manager; the empty states above, with a test for each.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-progress-panel.test.tsx`
- [x] **21. Work lists**
  - **Files:** `web/src/features/dashboard/components/next-actions-panel.tsx`, `deadlines-panel.tsx`, `services/dashboard-copy.ts`, `web/tests/component/dashboard-work-lists.test.tsx`
  - **Task:** card and action titles, "In N days", "Tomorrow", "Today", links, row tint, and the two empty sentences with a test for each.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-work-lists.test.tsx`
- [x] **22. Route**
  - **Files:** `web/src/app/(workspace)/(dashboard)/page.tsx`, `dashboard-content.tsx`; delete `web/src/app/(workspace)/page.tsx`; `web/src/features/dashboard/components/dashboard-notice.tsx`, `web/tests/unit/dashboard-route.test.ts`
  - **Task:** move `/` into the group; read the period and the data under `Suspense`; a read that is not `ok` renders `features/dashboard/components/dashboard-notice.tsx`, with a test that no card or zero shows.
  - **Verify:** `pnpm --dir web test tests/unit/dashboard-route.test.ts tests/unit/app-folder-names.test.ts`
- [x] **23. Board**
  - **Files:** `web/src/features/dashboard/components/dashboard-board.tsx`, `web/tests/component/dashboard-board.test.tsx`
  - **Task:** header with the filter; cards in 1, 2, or 4 columns; panels in 1, 2 (from `md`), or 3 columns (from `xl`: at 1024 px three panels make the bar names overlap); lists. One entrance on the board with `tw-animate-css` (`animate-in fade-in slide-in-from-bottom-2`, `--pms-motion-disclosure`, `motion-reduce:animate-none`). Keyed by the period so a new period draws again. Card links: assessments to `/reviews`, goals and verification to `/goals`.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-board.test.tsx`
- [x] **24. Skeleton loading** (boxes measured at 1440 px for the employee view only), in the same way as the other modules (asked on 2026-12-10)
  - **Files:** `web/src/features/dashboard/components/dashboard-skeleton.tsx`, `web/src/app/(workspace)/(dashboard)/loading.tsx`, `web/src/components/molecules/metric-card.tsx` (an optional real label on `MetricCardSkeleton`), `web/tests/component/dashboard-skeleton.test.tsx`
  - **Task:**
    - `SkeletonRegion` ("Loading your dashboard"): the 200 ms pause, then the fade, as on every other page.
    - What is known before the data is real text, by role (`useWorkspaceRole`): the page title, the four card labels, the panel titles, and the legend words. Only numbers, names, and dates are bars. Never "Loading..." text.
    - The same boxes as the board (it exports its grid classes): four cards, the bar panel (`BarChartSkeleton`), the donut panel (`DonutChartSkeleton`, five legend rows for HR, six for the others), the side panel (five department, six PIP, or three progress rows), and three rows each in Next Actions and Upcoming Deadlines.
    - `loading.tsx` and the `Suspense` fallback show the same skeleton. On a change of period the header and the filter stay, and only the board below them shows the skeleton.
    - Tests: for each role the titles and labels of the skeleton equal those of the board; `tests/unit/loading-states.test.ts` stays green.
    - Browser: compare the position of each box with the real page at 1440 and 375 px.
  - **Verify:** `pnpm --dir web test tests/component/dashboard-skeleton.test.tsx tests/unit/loading-states.test.ts`

### Phase E: proof and records

- [x] **25. Full checks:** `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build`; `security-auditor` on the endpoint and page; advisor review.
- [ ] **26. Browser check** (not verified: reduced motion, 768 px): HR, manager, and employee on localhost; light and dark; 375, 768, and 1440 px; reduced motion on and off; keyboard through cards, filter, and links. Go to another page and come back, and check whether the count-up and the chart draw run again (do not assume it). The built-in pane does not advance CSS animation: read `document.getAnimations()` and set `currentTime`, or use Chrome. No database write. Log out after.
- [x] **27. Records:** `web/DESIGN.md` (motion token, card hover, chart colors and their contrast: the Not Started slice in `--pms-divider` is about 1.3 to 1 on a white card, below 3 to 1, and its word and count carry the meaning), `docs/api-contracts.md`, `docs/project-structure.md`, a new `docs/handoffs/` file with the Lean Report, and its README row.

## Lean ladder

| Requirement                                                    | Rung    | Reuse                                                                                        |
| -------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| Charts and tooltip                                             | 2 and 5 | `ui/chart.tsx`, Recharts animation                                                           |
| Number count-up                                                | 4       | CSS `@property` and counters                                                                 |
| Card hover, bar growth                                         | 4       | CSS with existing tokens                                                                     |
| Empty states and the failed-read notice                        | 2       | `ui/empty`, `ui/alert`                                                                       |
| Cards, progress bars, date range, select, header, status words | 2       | `MetricCard`, `ui/progress`, `DateRangeField`, `ui/select`, `PageHeader`, `domain-labels.ts` |
| Role scope and overdue rule                                    | 2       | `viewerOf`, `currentTeamOf`, `isOverdue`, `permissionsOf`, `accessOf`                        |
| Dashboard numbers                                              | 7       | One new read-only endpoint                                                                   |

**Deferred**

| Item                                                                              | Trigger                                            |
| --------------------------------------------------------------------------------- | -------------------------------------------------- |
| Department and cycle filters (PRD Ui-001)                                         | The senior developer or the designer asks for them |
| Operational goals on the dashboard, and its "Create Goal" entry (PRD 15, E2E-075) | The operational goals module is built              |
| Chart colors of the images                                                        | The designer approves them                         |
| Thousands separators in the count-up                                              | A count reaches 1,000                              |
| A department report behind "View All"                                             | The Reports module is built                        |

## Not verified yet

- The browser behavior of the CSS count-up and of the Recharts replay inside `ResponsiveContainer`.
- How much dashboard data the development database holds. Empty panels may be all there is to see.
