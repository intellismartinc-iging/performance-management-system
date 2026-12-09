# Handoff: disabled fields, errors that stay, one search word, and skeletons for every module (2026-12-09)

## Objective

Five asks from the user, from two screenshots (the PIP enrollment form with red errors on filled fields, and an employee's 202 Files page):

1. A disabled field is disabled, and shows the not-allowed cursor. Why are read-only values built as inputs?
2. One placeholder for every search bar.
3. A field that has a value loses its error.
4. PIP and 202 Files pages (enroll, planning, add week, plan, employee file, journal and notice forms, notice) load as skeletons of the same layout, never as a sentence.
5. Every module and flow loads the same way.

Builds on [2026-12-09-listing-skeletons.md](2026-12-09-listing-skeletons.md) (the four listing skeletons and the sort hover). Read that one first.

## State

Uncommitted on `main`. No branch, commit, or push.

| Check                          | Result                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| Web tests                      | 164 files, 1928 tests pass                                                               |
| `pnpm typecheck`, web `eslint` | Pass                                                                                     |
| Security review                | `security-auditor` ran, read-only: no findings, overall risk NONE (see the last section) |

## What was wrong (the answer to "what is wrong in the implementation")

| #   | Cause                                                                                                                                                                                                                                                                                                                                                                                | Where                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| 1   | `Input` and `Button` (and tabs, toggle, accordion, dropdown item, select item, sidebar buttons) had `disabled:pointer-events-none`, which cancels their own `cursor-not-allowed`: the pointer goes to the parent and the arrow shows. Measured on Recorded By: `cursor: not-allowed` and `pointer-events: none`. Textarea, checkbox, switch, radio and the select trigger were fine. | `components/ui/*`                                                                                           |
| 2   | Display-only values were built three ways with no shared rule: `disabled` with a `bg-muted` override (Recorded By), `readOnly` (Week Ending, which looks and behaves as an editable date), and `readOnly disabled` (employee form).                                                                                                                                                  | `journal-entry-form.tsx`, `planning-week-fields.tsx`, `employee-form.tsx`                                   |
| 3   | The hand-written forms checked at submit and never cleared a field's error when its field changed. The helper existed (`utils/form-problems.ts` `withoutProblems`, used by the Goals record and the evaluator form) but the PIP and 202 Files forms did not use it. The API was not the cause: a test fills a whole form and sees its body sent with no error.                       | PIP enroll, planning, add week, progress, assess; 202 Files journal, notice draft and edit, notice response |
| 4   | Thirteen search bars with eight different placeholders.                                                                                                                                                                                                                                                                                                                              | `searchPlaceholder` on the shared toolbar                                                                   |
| 5   | Static "Loading..." sentences and blank (`fallback={null}`) loading states on thirty routes.                                                                                                                                                                                                                                                                                         | `app/(workspace)/**/page.tsx`                                                                               |

## What changed

- **Disabled (WP1).** `pointer-events-none` is gone from every disabled variant of `components/ui`, with `cursor-not-allowed` instead (buttons also on `data-disabled` and `aria-disabled`). Because a disabled control now receives the pointer, `hover` and `active` are redefined once in `app/globals.css` (`@custom-variant`) to skip `:disabled`, `[data-disabled]` and `[aria-disabled="true"]`. No class string changed, so a caller's own hover (the sort button) still works. `group-hover` is built on `hover` and also skips a disabled element. Verified in the browser (dark): a disabled pager button keeps `not-allowed` and its background on hover; an enabled one lights up; the sort button still shows `rgb(52, 67, 91)`.
- **Display-only (WP2).** One rule: a display-only value is a `disabled` field with no color override. Week Ending is `disabled`, Recorded By lost `bg-muted`, the employee form's fixed fields lost the redundant `readOnly`.
- **Errors (WP3).** `withoutProblems` now keeps what else a result holds (the blockers of a PIP action); `withoutFieldErrors` serves the forms that keep a plain record; `editedWeekFields` names the fields of a week that an edit changed (a new start also answers the end date). Every form above drops the error of a field as it gets a value, and the others stay. Verified in the browser on the enrollment form (empty submit: three errors; typing the title: its error goes, two stay; nothing was submitted). Already correct and left alone: Goals record, evaluator scoring, the cycle wizard (clears all on an edit), the template editors (derive their errors), and the react-hook-form forms (`onTouched`).
- **Search (WP4).** `ListingToolbar` writes `Search` itself; `searchPlaceholder` is removed from `ListingToolbar`, `FilterBar`, `FilteredTable` and the thirteen callers. The sidebar menu says `Search` too. The accessible name stays specific.
- **Skeletons (WP5 to WP8).** Shared parts: `FieldSkeleton` (real label, block of the real control height), `InlineSkeleton` (a bar inside a line of text: a `p` cannot hold a `div`), `TabsSkeleton`, `ToolbarTableSkeleton`, `FormSelect` `isLoading` (a skeleton line in the description slot replaces the sentence "Loading released evaluations."), `PageFrame` and the frames of the 202 Files, PIP plan pages. Each form exports its field list next to the form, and a test keeps the skeleton labels equal to the real form's labels.

## Routes with a skeleton and a `loading.tsx`

| Module        | Routes                                                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PIP           | `enroll`, `[plan-id]`, `[plan-id]/planning`, `[plan-id]/weeks/new` (the list was done before)                                                                                  |
| 202 Files     | `employees/[employee-id]` (Journal and NTE tabs from `?tab=`), `journal-entries/new`, `notices/new`, `notices/[notice-id]/edit`, `notices/[notice-id]`                         |
| Goals         | list (HR, manager, employee shapes), `[accomplishment-id]`                                                                                                                     |
| Review Cycles | register, `new`, `[cycle-id]/edit`, `[cycle-id]`                                                                                                                               |
| Reviews       | `results`, `results/[participant-id]`                                                                                                                                          |
| Templates     | KPI and behavioral lists (action placeholder included); `new`, `[template-id]`, `[template-id]/edit` got their own `loading.tsx` so that the list skeleton does not cover them |

Header buttons and descriptions that load late have a placeholder of the measured width (`HeaderActionSkeleton`, `InlineSkeleton`).

## Second review (advisor) and what it changed

- The cycle wizard skeleton and the cycle details skeleton held labels that nobody had read from the real page ("Cycle Details" with Evaluation Start and End, and an overview with "Evaluation Period" and "Deadline"). They now draw the real sections, legends, notes and labels of `CycleDetailsForm` and the real terms of `CycleOverview`, and tests render the real component and compare. Red run: 4 failed (3 label and click checks, 1 page size). Green: 25 passed in `module-skeletons.test.tsx`.
- The wizard skeleton held a live `<Link>` inside the busy region. It is now a `span`; a test asserts no link or button sits in that region.
- The KPI template skeleton drew a fixed 10 rows while the page reads the `pms-page-size` cookie. It now uses `useStoredPageSize(TEMPLATE_PAGE_SIZES, 10)`; a test checks 20 gives 20 rows and an unknown value gives 10.
- `rows` of `FieldSkeletonSpec` did nothing (the textarea control is 64 px at 1440 px whatever its rows). The field and its map are removed.

## How the hover and cursor readings were taken

The browser pane does not advance CSS transitions, so a first reading of a hovered background showed transparent. The conclusive readings ran with `style.transition = 'none'` on the element, then the computed `background-color`, `cursor` and `pointer-events` were read. Colors and cursors were read in the dark theme only.

## Guards (they keep this true)

- `tests/unit/loading-states.test.ts`: no page has `<p role="status">` as a loading state, no blank body, and every page that waits has a skeleton fallback. A temporary page with a static sentence made it fail (checked, then removed).
- `tests/unit/disabled-controls.test.tsx`: no `pointer-events-none` behind a disabled variant in `components/ui`; `globals.css` defines the guarded `hover` and `active`; disabled controls carry `cursor-not-allowed`.
- `tests/unit/server-client-constants.test.ts`: a file with no `"use client"` never imports a constant from a file that has it. Found by the browser, not by jsdom: a server skeleton imported a class string from the client record form shell and rendered the class as a function. Fixed for that file, and for an older bug of the same kind in `behavioral-template-details-skeleton.tsx` (`PINNED_BODY_CLASS`, now in `constants/pinned-layout.ts`).

## Measured at 1440 px (localhost, no writes)

Skeleton against the real page, `getBoundingClientRect`:

| Page                     | Matches                                                       | Differs                                               |
| ------------------------ | ------------------------------------------------------------- | ----------------------------------------------------- |
| PIP enrollment           | Header, back link, card, four fields (284, 284, 375 tops)     | Button 144 to 126 px: fixed                           |
| Journal and notice forms | Header, card, every field rect, button width                  | Notice edit button not measured (no draft)            |
| Employee file (journal)  | Header, summary card and its four facts, tabs, search, filter | Entry card height follows the text                    |
| PIP planning             | Plan details, week card (778 px), every week field            | Coverage table: 1 empty row against 2 bars            |
| Review Cycles register   | Header, tabs, toolbar, filters, card top                      | Sort header 40 to 45 px: fixed                        |
| Results                  | Header, toolbar, filters, card top                            | Export button was above the filters: now between them |
| KPI and behavioral lists | Header, toolbar, row 50                                       | KPI gap 16 to 20 px and the sort header: fixed        |

Not measured against real data: Goals, cycle wizard, cycle details, one result, notice page, plan page (state decides its actions), NTE tab, KPI/behavioral new, edit and details loading files (they reuse the skeletons their pages already used).

## Not verified

- The light theme in the browser (the hex values of the hover token and the disabled styles are the same in both themes by class; the contrast is tested).
- A phone width for the new skeletons except the PIP employee one measured before.
- The notice page and a notice row (the employee account has none).
- A real slow load: skeletons were drawn from a preview route that is deleted. The 200 ms delay means a fast load shows none.
- Whether the global `hover` override changes a hover somewhere I did not open: the suite passes and four control types were opened (default and outline button, sort button, disabled button).
- Touch screens: `hover` keeps `@media (hover: hover)`.

## Deferred

| Item                                                                    | Trigger       | Cost               |
| ----------------------------------------------------------------------- | ------------- | ------------------ |
| Skeleton for the notice and plan pages by state (the actions of a plan) | The user asks | A few placeholders |
| Row heights that follow the data                                        | Never needed  |                    |

## Security review (`security-auditor`, read-only, 2026-12-09)

**Target environment:** TypeScript, Next.js 16 App Router (React 19, Tailwind 4, base-ui). Scope: the shared UI and `globals.css`, the PIP and 202 Files forms and `utils/form-problems.ts`, the search toolbar, every skeleton and `loading.tsx`, the edited pages, the constants, and the manifests and CI.

**Result: no findings. Overall risk rating: NONE.**

| Check                                         | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Broken access control (A01:2021, CWE-284)     | Pages keep their guards: `pip/enroll/page.tsx:12-13` still calls `getCurrentUser` and `notFound()` for anyone but HR or a manager; the data readers and the API decide what each role reads. No loading file fetches data, reads a cookie, or imports a reader (checked by search). The role in the skeletons comes from the layout and only chooses a shape (`use-workspace-role.tsx`)                                           |
| Information exposure (CWE-200), informational | A `loading.tsx` can show its static labels and layout before the server guard answers, to an account that the page then refuses. It shows no data, only words that the page would show. Not rated as a finding                                                                                                                                                                                                                    |
| Disabled controls (CWE-602)                   | `pointer-events-none` was removed from disabled styles, so a disabled control now receives the pointer. A native disabled button still fires no click, and the Base UI parts ignore a disabled item; every action is checked again by the API. Week Ending and the fixed fields of the employee form are display-only: the end date is derived in `weekRequestOf` (`plan-forms.ts:83`), and `fixed()` is never registered or sent |
| Validation (A04:2021)                         | Clearing an error on edit is display only: each form still validates at submit with the shared schema, and the API validates again. A test fills a whole enrollment and sees its body sent with no field error                                                                                                                                                                                                                    |
| Injection and XSS (A03:2021, CWE-79)          | No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `fetch` or `process.env` in the changed or new source. The skeleton words are fixed strings                                                                                                                                                                                                                                                                    |
| Cookies (CWE-565)                             | The only `document.cookie` in the changed files is the sidebar open state (`sidebar.tsx:87`, unchanged: a UI preference)                                                                                                                                                                                                                                                                                                          |
| Supply chain (A06:2021)                       | No `package.json`, lockfile, workspace, CI, `proxy.ts` or Next config file changed. A route group does not change a pathname, so the session guard of `proxy.ts` applies as before                                                                                                                                                                                                                                                |
| Secrets (A02:2021)                            | No credential in the changed files; the test accounts are not written into any file                                                                                                                                                                                                                                                                                                                                               |

**Hardening tips:** none needed. **Not checked:** the API side of every page (not touched here).
