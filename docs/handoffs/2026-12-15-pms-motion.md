# Handoff: fixes after the color system, and motion across the web (2026-12-15)

## Objective

Fix what the color work broke, and make the web stop feeling static, without too much motion, by `design-engineering` (`foundations/motion-basics.md`).

## State

Done and uncommitted on the checkout of `feat/pip-nte-history`, together with the color work of `2026-12-15-pms-color-system.md`. Commit nothing until the user says so.

Verified: `web` tests 195 files and 2247 tests pass, `pnpm lint`, `pnpm typecheck`, and `pnpm --filter @pms/web build`. Seen in the browser as HR on localhost, read only: donut hover and tooltip at 1440 and 375 px, row lines, sidebar arrows, blue border of a stage in progress, one page fade and none on paging, pinned header while the list scrolls, and the reduced motion rule injected without its media query (`--tw-enter-scale` went from 0.95 to 1).

Not verified: reduced motion with the system setting on, the History panel in the browser (its classes are tested), manager and employee accounts, the toast, the accordion, Firefox, and Safari.

## Corrections to the color handoff

- Its two chevron icons were not dead: `workspace-sidebar.tsx` built the name from parts, so the arrows disappeared. Both files were restored. This work then removed `chevron-down.svg` for good, because one arrow that turns replaced it.
- The border of a stage in progress is blue again (`--pms-stage-active-border`, the designer's blue border color), as the user chose on 2026-12-02. The In Progress chip stays yellow, as the document says.

## Decisions

| Decision                                                | Reason                                                                                          |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Donut tooltip glides 400 ms                             | To match the bar chart, which the user named as the model                                       |
| A slice grows as a copy behind it                       | Scaling the slice moves its inner edge and makes the hover flicker under a pointer on that edge |
| `fade-reveal` marks page boxes and fades their children | A mark on the whole box either faded the header or faded again when a small loading box left    |
| No new library                                          | `tw-animate-css`, CSS, and Recharts cover every item                                            |

Each motion and its reason: `web/DESIGN.md`, section 6.

## Files

- Motion: `styles/motion.css`; the templates, `page-frame`, `files-page-frame`, `review-frame`, and the page roots of PIP, review templates, and the cycle wizard; `donut-chart`, `ui/chart`, `history-panel`, `workspace-sidebar`, `staff-plan-list`, `review-assessment-header`, `pinned-body`.
- Primitives in `components/ui`: `accordion`, `badge`, `button`, `progress`, `sidebar`, `switch`, `tabs`, `toast`. `switch.tsx` was last changed by the other developer: the change is `transition-all` to `transition`, for its owner to review.
- Lists: `dashboard-layout.ts` (straight row lines).
- Tests: new `component/page-motion.test.tsx` and `component/icon-files.test.tsx`; changed donut, sidebar, review page, dashboard board and skeleton, and listing color tests.

## Open items

- The user judges how it feels; each item can be dropped alone.
- The row line color (`--border`) is pale on white. A stronger one was not applied unasked.

## Prompt to continue

> Read `AGENTS.md`, then `docs/handoffs/2026-12-15-pms-motion.md` and `web/DESIGN.md` section 6. The work is uncommitted on the checkout; do not commit until asked.
