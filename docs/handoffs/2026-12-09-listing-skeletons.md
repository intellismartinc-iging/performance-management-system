# Handoff: loading states of 202 Files, PIP, Employees, My Team, and the sort hover color (2026-12-09)

## Objective

Each of the four listing pages shows a skeleton that sits where the real components sit, so nothing jumps when the data arrives. Before, Employees and My Team showed a bare table of five bars, and 202 Files and PIP showed a line of text. The model is All Reviews (`review-list-skeleton.tsx`, `reviews/(list)/loading.tsx`); the rules are in `web/DESIGN.md`, "Loading states".

Two small changes ride with it, both asked for in the same session:

- The sort button in a table header hovers with a tint of the header, not gray.
- The name column of Employees and 202 Files shows the initials avatar, as My Team does (see "Same session" below).

## State

Uncommitted on `main` (after the pull of 2026-12-09: PR 21 and PR 22 are in). No branch, commit, or push yet.

| Check                          | Result                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Web tests                      | 156 files, 1814 tests pass                                                    |
| `pnpm typecheck`, web `eslint` | Pass                                                                          |
| Security review                | `security-auditor` ran, read-only: no findings, overall risk NONE (see below) |

## What each page shows while it loads

Every skeleton is a `SkeletonRegion` (status, `aria-busy`, 200 ms delay). Real titles and column headings are text; only values are bars. A test per page keeps the headings equal to the real ones.

| Page      | Skeleton                                                        | Shape                                                                                                                                                                                      |
| --------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Employees | `features/employees/components/employee-list-skeleton.tsx`      | Search and filters (HR 4, others 2), the 7 headings, an avatar and a bar in the name cell, a pager. Rows = the page size the person chose (cookie `pms-page-size`, as the server reads it) |
| My Team   | `features/employees/components/employee-team-list-skeleton.tsx` | Search and 3 filters, 4 headings, avatar, pager, stored page size                                                                                                                          |
| 202 Files | `features/employee-files/components/files-skeleton.tsx`         | HR and manager: search only, 8 headings, the taller header row of the sort button, avatar, pager, 10 rows. Employee: "My Notices", 4 headings, 5 rows, no pager                            |
| PIP       | `features/pip/components/pip-list-skeleton.tsx`                 | Staff: 4 count cards, search with one filter, 6 headings, pager, 10 rows. Employee: "My Plans", Open and Closed tabs, 4 headings, 5 rows                                                   |

Header buttons that load late (Create Employee for HR, Manual Enrollment for HR and managers) have a placeholder of the measured width: `components/molecules/header-action-skeleton.tsx`. The role gives the shape, never an access.

Shared parts that changed:

- `ListingToolbarSkeleton` takes `labels`: each filter bar holds its "All ..." word as invisible text and carries the width classes of the real filter box (`sm:w-auto sm:min-w-48`). Without `labels` the old fixed bars stay (All Reviews uses them).
- `DataTableSkeleton` takes `personColumn`: an avatar circle and a bar in the first cell, so a row is as tall as a real one.
- The real tables export their box classes (`EMPLOYEE_TABLE_LAYOUT`, `TEAM_TABLE_LAYOUT`, `MASTERLIST_LAYOUT`, `STAFF_METRICS_CLASS`), and the skeletons import them: a skeleton cannot drift from its table.
- `constants/listing-pages.ts` holds the heading and line of the four pages, read by each page and its `loading.tsx`.

## Routes

Each page has a `loading.tsx` that shows the same skeleton as its `Suspense` fallback.

- `employees/loading.tsx` and `my-team/loading.tsx` stand in their own folders.
- 202 Files and PIP have sub-routes (an employee file, a notice, a plan, enrollment) that keep the generic loading state. Their list pages moved into a route group, as All Reviews did. The addresses did not change.

| From                                 | To                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `app/(workspace)/202-files/page.tsx` | `app/(workspace)/202-files/(list)/page.tsx`, with a new `(list)/loading.tsx` |
| `app/(workspace)/pip/page.tsx`       | `app/(workspace)/pip/(list)/page.tsx`, with a new `(list)/loading.tsx`       |

`files-content.tsx`, `pip-content.tsx` and every other file stay where they were.

## Measured at 1440 px (logged in on localhost, no writes)

A temporary preview route drew each skeleton beside the real page, and I compared the boxes with `getBoundingClientRect`. The route was deleted afterward.

| Page (role)                  | Matches                                                                                                                     | Differs                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Employees (HR)               | Heading, toolbar (top 170, height 96, the four filter widths 192, 192, 214, 192), card top, header row 40, first column 240 | Row height: 57 (skeleton) against 85 (real rows wrap to three lines of seed text) |
| My Team (manager)            | Heading, toolbar, filter widths, card top, card height 681, header row, rows 57, pager top                                  | Column widths follow the data                                                     |
| 202 Files (HR)               | Heading, toolbar, card top, header row 45                                                                                   | Rows: 57 against 65 (two lines of seed text)                                      |
| PIP (HR)                     | Heading, 4 cards, toolbar, card top, header row, rows 50, pager                                                             | Button 144 px before, now 176                                                     |
| PIP and 202 Files (employee) | Heading, "My Plans" and "My Notices" 170 and 28, tabs 214 and 44, table top, header row                                     | Tab widths within 3 px; the empty-row height of the real page is the message      |

Phone (375 px): the PIP employee skeleton stacks its rows with dividers, as the real table does.

## Sort button hover

The sort button of a table header used the ghost variant, which hovers with `--muted` (neutral gray). On the blue header it showed as a gray patch (screenshot of Last Updated). Now:

| Token (`styles/colors.css`) | Light     | Dark      | Derived from                                 | Text on it                                      |
| --------------------------- | --------- | --------- | -------------------------------------------- | ----------------------------------------------- |
| `--pms-table-header-hover`  | `#D6E1EC` | `#34435B` | The header text color at 10% over the header | `--pms-table-header-text`: 5.72 to 1, 7.65 to 1 |

The button keeps the header text color on hover (`hover:text-(color:--pms-table-header-text)`). In the browser the computed hover color was `rgb(52, 67, 91)` (dark), equal to the token, on 202 Files and on All Reviews. The light theme is covered by the unit test of the hex values, not by the browser.

This changes the sort button of every sortable table (202 Files, All Reviews and My Reviews, Review Cycles). The color hold of 2026-12-02 is about the Figma colors: this token is derived, the designer palette (`--base-*`) is untouched, and the user asked for it. The designer should confirm it with the rest of the derived colors.

## Same session, in the working tree

Also uncommitted, from earlier in the day (the avatar change is what the skeleton mirrors):

- Sidebar logo: 278 px wide (the Figma width) and aligned to the start.
- Select lists open as wide as their longest item, and the filter box grows with its words (`select.tsx`, `filter-bar.tsx`).
- Employees and 202 Files show the initials avatar before the name, as My Team does.
- Employees and My Team show first and last name only (`employeeListName`).
- My Team shows no position under the name: it is in its own column. This reverses a choice of Lester (2026-12-09).

## Lean cleanup

`isLoading` of `EmployeeTable` and `EmployeeTeamTable` had no caller left and is removed. `DataTable` keeps `isLoading` and `loadingRows`: Review Cycles, the two template lists and the review list still use them.

## Security review (`security-auditor`, read-only, 2026-12-09)

**Target environment:** TypeScript, Next.js 16 App Router (React 19, Tailwind 4, base-ui). Scope: the four pages and their `loading.tsx`, the skeletons, `header-action-skeleton.tsx`, the toolbar, pager and data table parts, `select.tsx`, the two employee tables, the masterlist, `staff-plan-list.tsx`, `listing-pages.ts`, `colors.css`, and the manifests and CI.

**Result: no findings. Overall risk rating: NONE.** What was checked, and how:

| Check                                                                                       | Evidence                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Broken access control (A01:2021, CWE-284): the route group could have left a page unguarded | `src/proxy.ts` matches the pathname only (`decideRoute(request.nextUrl.pathname, ...)`, `session-guard.ts:58`). A route group is not part of the pathname, so `/pip` and `/202-files` are guarded as before. Each page still calls `getCurrentUser` and the API readers; the API decides what each role reads          |
| The role in the skeletons (CWE-602, client-side enforcement)                                | `HeaderActionSkeleton` and the skeletons read `useWorkspaceRole` only to choose a shape. The role comes from the layout (`app/(workspace)/layout.tsx:33`, from the session user), and the real Create Employee button still returns `null` unless `getCurrentUser().role` is `ADMIN` (`employee-create-action.tsx:11`) |
| Injection and XSS (A03:2021, CWE-79)                                                        | No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `fetch`, or `process.env` in the changed source. Skeleton text is fixed strings; `listing-pages.ts` holds constants                                                                                                                                 |
| Cookie handling (CWE-565)                                                                   | `use-stored-page-size.ts` is not changed: it reads the page-size preference cookie and accepts only a value from the allowed list, otherwise the default. The tests that write `document.cookie` only set that preference                                                                                              |
| Supply chain (A06:2021)                                                                     | No change to any `package.json`, lockfile, workspace file, or CI file. No dependency added                                                                                                                                                                                                                             |
| Secrets (A02:2021)                                                                          | No credential, token, or key in the changed files; the test accounts are not written into any file                                                                                                                                                                                                                     |

**Hardening tips:** none needed for this change. **Not checked:** the API side of PIP and 202 Files (not touched here).

## Not verified

- The light theme in the browser (the hex values and their contrast are tested).
- Rows with real notices (the employee account has none): the notice row height is copied from the PIP register, which has the same status pill.
- A real slow load: the skeletons were drawn from a preview route, not caught mid-load. The 200 ms delay means a fast load never shows one.
- Whether a client navigation shows the route `loading.tsx` before the page's fallback (not measured with `cacheComponents` on). Both show the same thing, so the answer does not change what the user sees.
- Tablet widths (768 and 1024 px).
- PIP header action: if a manager has no one to enroll, the placeholder shows and then disappears.

## Deferred

| Item                                                                                    | Trigger                             | Cost                                    |
| --------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------- |
| Skeleton for `pip/[plan-id]`, `pip/enroll`, and the 202 Files employee and notice pages | The user asks                       | One skeleton and one `loading.tsx` each |
| Skeletons for Reports, Goals, Review Cycles                                             | The user asks                       | Same                                    |
| Row heights that follow the data                                                        | Never needed: the real data decides |                                         |

## Corrections to older handoffs

None of the older handoffs is wrong about this. The Reviews skeleton rows of `2026-12-02` stay the model.
