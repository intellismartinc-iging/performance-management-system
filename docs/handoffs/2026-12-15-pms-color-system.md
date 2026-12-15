# The designer color system, and dead code removed

## State

Uncommitted on the checkout of `feat/pip-nte-history`, on top of [PR 26](https://github.com/iti-vin/performance-management-system/pull/26). Web only: no backend, contract, schema, or migration change. A branch for this work starts from `feat/pip-nte-history` (a stacked pull request): it changes files that PR 26 adds or changes (`history-panel.tsx`, `plan-detail.tsx`, `planning-panel.tsx`).

## Objective

Apply "PMS Design Color System" (the designer's document, 2026-12-15) across the web, and remove code that nothing uses. It ends the hold on color changes of 2026-12-02.

## Decisions

| Decision                                                                                                               | Reason                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Fills, borders, charts, and the primary button take the hex of the document                                            | The user chose it. White on the button is 3.64 to 1, recorded as the one exception                 |
| Text that reads under 4.5 to 1 takes a darker shade of the same hue                                                    | The document says it meets WCAG AA; chip text, links, and muted text on gray and blue fills do not |
| Inputs keep the border `#778699`                                                                                       | The outline of the document is 1.48 to 1 on white                                                  |
| `text-primary` reads `--pms-link` through `--text-color-primary`                                                       | A fill and a text cannot share one value. No call site changed                                     |
| Tones keep their meaning names (`neutral`, `queued`, `complete`, `alert`, `active`) and gain `assigned` and `returned` | Components read a meaning, not a palette color                                                     |
| Dark theme: canvas and panels stay, link becomes `#51A1E9`                                                             | The document defines light only                                                                    |

`web/DESIGN.md` section 2 holds the palette, the tone of every status, and the measured ratios.

## What a reader sees change

| Status                                                               | Before        | Now              |
| -------------------------------------------------------------------- | ------------- | ---------------- |
| Submitted, Scheduled, Responded                                      | amber         | violet           |
| In Progress, Pending Approval, active cycle or plan, Waiting for you | blue or amber | yellow           |
| Assigned, Issued, active employee                                    | green         | green (own tone) |
| Completed, Published, Verified                                       | green         | blue             |
| Returned                                                             | red           | orange           |
| Not Started on a stage card                                          | amber         | gray             |

The document also replaces three earlier picks of the user: the status surfaces of 2026-12-01, the border of the stage card in progress of 2026-12-02 (`#BFDBFECC`; it was made yellow here and put back to blue the same day, see `2026-12-15-pms-motion.md`), and Published in green (now blue).

White on the primary blue is accepted by the user for buttons. The app also shows it on the company initials tile, the number of the active stage, and the end days of a date range: for the user or the designer to confirm.

## Removed

- 14 component files that nothing imported (`achievement-badge`, `score-bar`, `employee-lookup`, `export-button`, `row-actions-menu`, `timeline`, `notification-menu`, `workspace-placeholder-template`, `detail-page-template`, `breadcrumb`, `button-group`, `kbd`, `toggle`, `toggle-group`), `GOAL_STATUS_LABELS`, and four date formatters.
- Dependencies of `web`: `@tanstack/react-table`, `msw`, `vitest-axe`, `@playwright/test`.
- Public files: `assets/hrdotnet-logo-only.png`. The two chevron icons were deleted by mistake, because their names are built from parts, and were restored (see `2026-12-15-pms-motion.md`).
- The attendance, calendar, and unread status tokens of the old guide.

`components/ui/switch.tsx` is unused too. It stays: a third developer changed it on 2026-12-09.

## Files

- Color: `styles/colors.css`, `styles/surfaces.css`, `app/globals.css`, `constants/review-tones.ts`, `constants/domain-labels.ts`, and the components that chose a color by themselves.
- Tests: `tests/helpers/css-color.ts` and `tests/component/status-badge.test.tsx` are new. `listing-colors.test.ts` is rewritten around the document.
- Modules of the senior developer changed: 202 Files (journal chips, summary tiles) and PIP (coverage chip, KPI badge).
- Rules and documents: `AGENTS.md` and `web/AGENTS.md` (one line each names the palettes), `web/DESIGN.md`, `docs/system-architecture.md`.

## Verification

| Check                                         | Result                                                                                                                                                                                                                                                                             |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Red run                                       | The color, status, chip, and coverage cases failed on the old values before the change                                                                                                                                                                                             |
| Removal                                       | No red run: full tests and typecheck passed after it                                                                                                                                                                                                                               |
| `pnpm --filter @pms/web test`                 | 2,214 tests pass across 193 files                                                                                                                                                                                                                                                  |
| Web `lint`, `typecheck`, `build`              | Pass                                                                                                                                                                                                                                                                               |
| Browser, HR and manager, localhost, read only | Text contrast read from the page, light and dark, at 1440 px: dashboard, reviews, one review, review cycles, goals, 202 Files list, PIP list and one plan, KPI templates, reports. Below the limit only: white on the primary blue, and the dropdown arrow in dark (3.66, an icon) |
| UI linter rules                               | Theming section only (no markup or behaviour changed): hover and pressed add contrast, every status keeps its word                                                                                                                                                                 |
| Also seen                                     | Dashboard and reviews at 375 px, the login page with keyboard focus, My Team                                                                                                                                                                                                       |

A theme switched by script while the pane is hidden leaves elements with a transition in the old color. Turn transitions off before measuring.

## Open

- The designer to confirm the statuses that the document does not name (`web/DESIGN.md` 2.5), the pairs of the document under the baseline (2.8), and the dark theme. Not Started and Locked are both gray in the review status chart, as the document says.
- Not seen in a browser: the employee view, one employee file with its notices and journal, the notice dialog, the template builders and their saved toasts, the PDF of a report, hover and pressed states, and Firefox or Safari.
- The backend dev server and its data were not touched. No record was written.

## Continue from here

> Read `AGENTS.md` and this handoff. The work is uncommitted on the checkout of `feat/pip-nte-history`. Ask before committing. A branch for it starts from that branch.
