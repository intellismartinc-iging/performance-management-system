# Plan: PIP pages, NTE notice dialog, and history panels

Written on 2026-12-14 for an implementer that has not seen the conversation or the designs. Paths are from the repository root. Read `AGENTS.md`, `web/AGENTS.md`, `web/llm.txt`, and `web/DESIGN.md` first.

## 0. Gate

Run locally, in the existing checkout. This plan is not committed yet and the images are ignored by git, so a cloud run or a fresh clone sees neither.

PR 25 (the reports module and the new KPI builder) is merged: `origin/main` is at `ae18093` or later. The work starts from that. Check with `git merge-base --is-ancestor ae18093 HEAD`; if it fails, stop and say so.

- Phase 0 only reads, on `main`. Phase 1 starts the branch: `git fetch origin`, then `git switch -c feat/pip-nte-history origin/main`.
- Phases 2 to 4 check `git branch --show-current`. It must be `feat/pip-nte-history`; if not, stop. Never run `switch -c`, `switch -C`, `reset`, `checkout --`, `stash`, or `clean`: the work of the earlier phases is not committed.

## 1. Goal

1. A PIP plan opens on its own page `/pip/{planId}`, not in a dialog, with the layouts of images 02 to 08.
2. A notice (NTE) always opens in a dialog, for every role, the own notice included, with the layouts of images 09 to 11.
3. History opens in a side panel: PIP, KPI goal templates, Behavioral assessment templates, and the notice dialog.

## 2. Decisions of the user (2026-12-14)

| Topic                        | Decision                                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Acknowledge on an own plan   | Keep it. A person who is the employee of a plan acknowledges it, HR included. Change no rule                      |
| History panel                | Beside the content from `lg` up (the content gets narrower). Below `lg`, the shadcn Base UI Drawer from the right |
| Actions that the images omit | Keep every one: Cancel on a draft, Close Plan on an active plan, History on draft and awaiting planning           |
| Start                        | From `main`, after PR 25 (merged on 2026-12-14)                                                                   |

About image 01: it reported that HR sees "Acknowledge Plan". The cause is not a role bug. `backend/src/modules/pip/services/pip-access.ts` reads a plan as `subject` when `plan.employeeId` is the caller, and in the seed (`packages/database/seeds/pip.sql`) another person enrolled that HR account. HR never gets the button on the plan of somebody else. Add a test that holds this, and do not hide the button by role.

## 3. Rules (not all of them are in the repository files)

- Do not commit and do not push. The user asks for that later.
- Never connect to the database and never run SQL. The user runs all SQL.
- Never restart or stop the dev servers (web 3000, backend 4000). Never run the backend build while its dev server runs.
- Type no password and save no record in a browser. The user logs in for browser checks.
- Change no file in `backend/`, `packages/shared-types/`, or `packages/database/`. If a label in this plan has no data, stop and list it.
- Use existing color tokens. Add no color. Do not edit `web/src/components/ui/toast.tsx`.
- Add no dependency. `@base-ui/react` (installed) already ships `drawer`.
- Never stage `web/images/` or `.claude/`. The repository is public: no personal name and no password in a tracked file. Write "senior developer" for the other developer. The PIP and 202 Files modules were started by the senior developer: list each change to them in the handoff.
- Selects show the chosen item only. Display-only fields are disabled. Field errors sit under their field, and required marks are red.
- Test first (`AGENTS.md`). No em dashes and no emojis in code, comments, and docs.

## 4. Verified facts

Checked in the code on 2026-12-14. Verify a line before you rely on it.

| Area                       | Fact                                                                                                                                                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PIP page                   | `web/src/app/(workspace)/pip/[plan-id]/page.tsx` renders `plan-content.tsx`, with or without a `dialog` prop                                                                                                         |
| PIP dialog                 | `features/pip/components/plan-view-dialog.tsx` holds Activate, Cancel, Close (with `ConfirmationDialog` and `ReasonDialog`), and the planning link                                                                   |
| Who opens the dialog       | `pip-content.tsx` reads `?plan=`; `features/pip/components/staff-plan-list.tsx` links `?plan=`; `services/planning-links.ts` returns `/pip?plan=`. `plan-list.tsx` (employee) already links `/pip/{id}`              |
| Plan body                  | `features/pip/components/plan-detail.tsx` (`PlanDetail`, `PlanHistory`), `staff-planning.tsx`, `staff-outcomes.tsx`, `employee-actions.tsx`                                                                          |
| Views                      | `services/pip-reader.ts` `planViewSchema`: `viewer` is `staff` or `employee`, by the shape the API sends                                                                                                             |
| PIP history                | `GET /pip-plans/{id}/history`, staff only (HR and the manager of the employee). Audit rows: `action`, `actorId`, `occurredAt`, `reason`. No actor name. Labels: `PIP_HISTORY_LABELS` in `constants/domain-labels.ts` |
| Notice dialog              | `features/employee-files/components/notice-dialog.tsx` (`NoticeDialog`), opened by `?tab=nte&notice=` in `app/(workspace)/202-files/employees/[employee-id]/employee-file-content.tsx`                               |
| Notice on a page           | `components/notice-detail.tsx` (respond form and `onRead`), shown by `app/(workspace)/202-files/notices/[notice-id]/notice-content.tsx`                                                                              |
| Why the own notice differs | `notice-register.tsx` links an own file to `/202-files/notices/{id}`, and `employee-file-content.tsx` opens no dialog when `isOwnFile`. `file-tables.tsx` links the employee view to the same page                   |
| NTE history                | `GET /nte-notices/{id}/history`, HR only (`AdminRoleGuard`). `services/notice-record.ts` `noticeRecordOf` turns it into entries with names                                                                           |
| Template history           | `GET /kpi-goals/{id}/versions` and the behavioral equivalent: `version` (whole number), `publishedAt`, `publishedByName`, `isCurrent`                                                                                |
| Template history today     | `features/review-templates/components/template-version-history.tsx`, a card on both details pages (`reviews/templates/*/[template-id]/page.tsx`), opening `?version=N`                                               |

Before you delete or move a route, search links to it: `rg "202-files/notices|\?plan=|pipHref|planHref" web/src backend/src`.

## 5. The images

Folder: `.claude/prompts/pip-nte-history/`. Open each image of your phase. If you cannot view images, say so and stop: do not build a layout from this text alone.

| File                                  | What it shows                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-pip-own-plan-acknowledge`         | Today: the dialog of an own plan with "Acknowledge Plan". Context only                                                                                                                                                                                                                                                                                         |
| `02-pip-draft-page`                   | Draft page. Back link "Back to PIP", title, chip "Draft", subtitle "{employee} · {position}", actions "Edit Plan" (outline) and "Activate Plan" (primary). Cards: Plan Overview, Source Evaluation Evidence, one card per week                                                                                                                                 |
| `03-pip-draft-top`                    | The same, top                                                                                                                                                                                                                                                                                                                                                  |
| `04-pip-draft-weeks`                  | The same, scrolled: two week cards, the header stays                                                                                                                                                                                                                                                                                                           |
| `05-pip-active-top`                   | Active page. Chip "Active". Actions "History" (icon and text), "Cancel Plan", "Add Weekly Plan"                                                                                                                                                                                                                                                                |
| `06-pip-active-weeks`                 | The same, scrolled. Week chips: Awaiting Assessment, In Progress, Pending                                                                                                                                                                                                                                                                                      |
| `07-pip-awaiting-top`                 | Awaiting planning. No chip by the title; the chip "Awaiting Planning" sits in Plan Overview. Actions "Cancel Plan", "Configure Plan". Table "Failed KPI Coverage": Failed indicator, Evaluation, Coverage, Action                                                                                                                                              |
| `08-pip-awaiting-bottom`              | Below the table: Source Evaluation Evidence as closed rows (evaluation name, "KPI x / 5" chip, "n indicators · n below target"), then the empty state "No weekly sections configured yet" with "Configure Weekly Plan"                                                                                                                                         |
| `09-nte-issued-dialog`                | Dialog. Title is the subject, line "Issued notice · Contents are locked while awaiting employee explanation", history icon and close. Card "Notice to Explain" with status chip; two columns: Category, Explanation Deadline, Incident Date, Reference, Issued By, Employee Read Receipt; rule; Notice Body. Footer "Cancel NTE", "Close Early With Exception" |
| `10-nte-issued-history-open`          | The same with the history icon in primary color and a "Record History" column at the right inside the dialog, with its own close. Groups "Today", "Yesterday"; each entry: title, person, time                                                                                                                                                                 |
| `11-nte-draft-dialog`                 | Draft. Line "HR confidential draft. Review details before issuing to the employee.", edit icon and close. Footer "Cancel NTE", "Issue NTE"                                                                                                                                                                                                                     |
| `12-pip-header-history-button`        | PIP header with the "History" button, closed                                                                                                                                                                                                                                                                                                                   |
| `13-pip-history-open`                 | "History" in primary color; panel "Record History" at the right, under the header; the cards get narrower. Groups "Today", "Yesterday", "Last week"                                                                                                                                                                                                            |
| `14-kpi-template-history-open`        | Panel "Version History": groups Today, Yesterday, This week, Last week, Older. Current entry has a primary left edge and a "Current Version" chip                                                                                                                                                                                                              |
| `15-behavioral-template-history-open` | The same panel on a behavioral template                                                                                                                                                                                                                                                                                                                        |

**Mock data in the images, not requirements. Do not build or hardcode any of it:**

- All names, dates, and numbers.
- Versions such as "4.1" and "4.2": the app has whole versions only.
- "Closed" in the history of a notice that is still issued.
- "(HR Administrator)" in the evidence text, and the body text of a notice.
- The dash in "Week 1 - Regression Checklist": write `Week {n}: {focus}`.
- The page bodies of images 14 and 15 (the "Goals Performance" table and the question cards). Change only the History button and the panel there.

## 6. Who sees what

"Staff" is HR, or the manager of that employee. "Subject" is the employee of the record.

**PIP page** (staff never act on their own plan; they read it as its subject)

| Status            | Staff: header actions                                                           | Subject                                         |
| ----------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- |
| draft             | History, Cancel Plan, Edit Plan, Activate Plan                                  | Cannot read a draft                             |
| awaiting_planning | History, Cancel Plan, Configure Plan (Activate stays unavailable until planned) | Acknowledge Plan, once                          |
| active            | History, Cancel Plan, Close Plan, Add Weekly Plan                               | Acknowledge once, then Report Progress per week |
| closed states     | History                                                                         | Read only                                       |

Keep the conditions that the current code puts on each action (`plan-content.tsx`, `staff-planning.tsx`, `staff-outcomes.tsx`). The table places them; it does not widen them. Closed states keep the content that the dialog shows today.

The buttons of the images are the existing actions, some under a new name. There is no new page and no "edit plan details" form. Update the tests that look for the old names.

| Button                                                                    | Target                                                        |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Edit Plan (was "Edit Weekly Plan"), Configure Plan, Configure Weekly Plan | `planningHref(planId, false)` in `services/planning-links.ts` |
| Add Weekly Plan (was "Add Weekly Section")                                | `planningHref(planId, true)`                                  |
| Activate Plan, Cancel Plan, Close Plan                                    | the actions and dialogs that `PlanViewDialog` has today       |
| History                                                                   | the panel of section 7.1                                      |

**Notice dialog**

| Viewer                         | History icon                          | Actions                                                                              |
| ------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------ |
| HR, notice of another person   | Yes (beside the edit icon on a draft) | As today in `NoticeDialog`: Issue, Cancel, Close                                     |
| Manager, team notice           | No (the API refuses)                  | None                                                                                 |
| Subject (any role), own notice | No                                    | Explanation form and submit while the status allows it, as `NoticeDetail` does today |

The read receipt (`onRead`) fires only for the subject. "Issued By" and "Employee Read Receipt" show only where they show today. A subject never sees a draft.

**History button**: exactly where its data endpoint allows the viewer. Templates: whoever reads the details page today.

## 7. Design

### 7.1 History panel (one component, four callers)

- New `web/src/components/organisms/history-panel.tsx`: title, groups of entries (title, person, time, optional link, optional current mark, optional reason), open state, close. A feature does not import another feature, so it lives in `components/`.
- New pure helper in `web/src/utils/`: groups entries by the Manila day into Today, Yesterday, This week (from Monday), Last week, Older, newest first. Today and Yesterday show the time; older entries show the day ("Dec 4"). Reuse `utils/workspace-date.ts`.
- A version with a null `publishedAt` goes to a group "Not published", shown first, with no time.
- From `lg` up: an `aside` at the right of the content, under the page header, with the content narrowing. Below `lg`: `Drawer` with `swipeDirection="right"`. At 1024 px the open sidebar leaves little room: if the cards break there, move the switch to `xl` and report it.
- The button has `aria-expanded` and `aria-controls`, turns primary when open, and Escape closes the panel and returns focus to the button.
- Person names: templates use `publishedByName`. A notice uses `noticeRecordOf`. PIP resolves `actorId` from the employee list that the page already reads; no `actorId` reads "System", and an unknown one reads "Not recorded". Known limit, not a bug: a manager reads the team only, so an HR actor shows as "Not recorded". Do not change the backend for it.
- Install: in `web/`, `pnpm exec shadcn add drawer`. Answer no to every overwrite. The result must be one new file `components/ui/drawer.tsx` that imports `@base-ui/react/drawer`. If it imports `vaul` or changes `package.json`, discard it and stop.
- The shadcn docs ask for `body { position: relative }` (iOS). Add it to `app/globals.css`, then check the sign-in splash, the sidebar, a toast, and an open dialog at 1440 and 375 px. If any of them moves, remove the rule and report it.
- Templates: the panel replaces the card `TemplateVersionHistory`. An entry opens `?version=N` as today.

### 7.2 PIP page

- Header like the other detail pages: back link, title, status chip, subtitle, actions at the right, pinned above the scroll. Move the confirm and reason dialogs of `PlanViewDialog` into this header.
- List links, the planning and week pages, and `/pip?plan={id}` all lead to `/pip/{id}`. `?plan=` redirects, so that old links work. Delete `PlanViewDialog` when nothing uses it.
- Plan Overview, two columns: Employee (staff), Enrollment ("Manual", or "Automatic (n Referrals)"), Weekly Sections "(a / n assessed)", Acknowledgement ("Acknowledged on {day}" or "Not yet acknowledged"), Enrollment Reason. Keep the closed fields that exist today.
- "Notice Body": awaiting planning: "Awaiting Manager/HR planning and activation. Map every failed KPI indicator to a weekly section or record a reasoned exclusion before activating." Active with an ended, unassessed week: "Plan is active. Week {n} ended on {day} and is ready for Manager/HR assessment." Otherwise leave the section out.
- Source Evaluation Evidence: a manual plan without sources shows "Manual enrollment by {name} on {day}. Weekly goals below were declared directly by Manager/HR and do not alter prior evaluation ratings." without "by {name}" when the view has no author. With sources, keep the evidence that the app shows today, styled as image 08.
- Week card: "Week n · {start} - {end}", "Week n: {focus}", Source, Improvement Goal (`goalDescription`), Success Criteria (`direction`, `targetValue`, `unit`), Actions and Deliverables (`actions`), Manager Support / Resources (`support`), status chip. Keep progress, assessment, and their forms where they are today.

### 7.3 Notice dialog

- One dialog for every role. Own notices open it too: `?tab=nte&notice={id}` on an own file, and `?notice={id}` on the employee view of `/202-files`.
- `/202-files/notices/{id}` stays as a redirect to the dialog (old links).
- Move the respond form and the `onRead` effect from `NoticeDetail` into the dialog for the subject. Delete `NoticeDetail` when nothing uses it.
- History moves from the section under the notice into the panel: a column inside the dialog from `lg` up, the Drawer below. The Drawer then opens inside a modal dialog: if focus or scrolling fails there, keep the history as a section under the notice below `lg`, as today, and report it.

## 8. Phases

Do one phase per run. End each with tests, lint, and typecheck green, then report and stop.

| Phase         | Work                                                                                                                                                                                                                              | Done when                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 0 (read only) | Run the gate. Fill a field map: each label of sections 5 to 7 to its DTO field with `file:line`. Find where each role lists its own notices (a manager is not in their own masterlist) and where notice and plan links are built. | The map is in the reply. Every missing field or route is listed. No file changed                                         |
| 1             | Drawer, grouping helper, `HistoryPanel`, then KPI and Behavioral template history                                                                                                                                                 | Both details pages match images 14 and 15 (panel only)                                                                   |
| 2             | PIP page per status, header actions, redirect, PIP history panel                                                                                                                                                                  | Images 02 to 08, 12, 13; the matrix of section 6 has tests                                                               |
| 3             | Notice dialog for all roles, redirect, notice history panel                                                                                                                                                                       | Images 09 to 11; an own notice opens in the dialog, the respond form works in tests, `onRead` fires only for the subject |
| 4             | `web/DESIGN.md`, `docs/`, a security review of the changes, a handoff and its README row                                                                                                                                          | Checks below pass                                                                                                        |

The user commits after checking a phase, so that a bad phase can be undone alone. Do not commit yourself.

Existing tests that describe the old dialog or page behavior are rewritten, not deleted: role coverage stays. Each new rule gets a test that failed first.

## 9. Checks and report

- `pnpm --filter @pms/web test`, `lint`, `typecheck`; `pnpm --filter @pms/web build` at the end of phases 2 to 4.
- Look at 1440, 1024, and 375 px, light and dark, after the user logs in. Say what you did not check.
- Search changed files for passwords.
- Report: what changed, red and green runs, a Lean Report (`AGENTS.md`), security notes, what is unverified, and open questions. Claim nothing that you did not run.
- `AGENTS.md` asks for a second review and you have none: call each phase "unreviewed" in the report. The user brings the diff to a reviewer or to the senior developer.

Stop and ask when: a field or endpoint is missing, an image and this plan disagree, a change would need `backend/` or `packages/`, or a test fails for a reason you cannot explain.
