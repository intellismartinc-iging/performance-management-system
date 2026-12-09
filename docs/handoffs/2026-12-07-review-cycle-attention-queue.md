# Handoff for the paged Review Cycles attention queue

## Objective and state

Keep the Review Cycles register close to the top of the page as the HR attention queue grows. The implementation is uncommitted on `main` at `8b8204b`. This supersedes the expandable list described in [the previous panel handoff](2026-12-31-review-cycle-attention-panel.md).

## Decisions

- The header shows the number of cycles. Each row puts the linked cycle name and supporting details on the left, with status badges on the right at desktop widths and below on narrow screens.
- A page shows up to three rows. Previous and Next appear when another page exists. The range updates in a polite live region. Boundary controls remain focusable so keyboard focus stays in place after paging.
- Use the existing PMS pagination primitives, buttons, badges, and browser list memory. Back from Cycle Details returns to the same queue page. A reload starts at the first page.
- Keep the order from the API until HR chooses a priority policy. Active rows link to Progress. Scheduled rows link to Cycle Details for the individual blockers.
- The full list pager includes a page size selector, numbered controls, and scroll reset. The queue uses the smaller primitives for its fixed page size and leaves the register scroll behavior alone.

## Verified checks

| Check                                                                                        | Result                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm --filter @pms/web test tests/component/cycle-attention.test.tsx` before implementation | 2 expected failures, 4 passes. The total and pager are missing.                                                                                                                                                                      |
| Same command after implementation                                                            | 6 pass.                                                                                                                                                                                                                              |
| `pnpm --filter @pms/web test`                                                                | 134 files and 1533 tests pass.                                                                                                                                                                                                       |
| `pnpm --filter @pms/web lint` and `pnpm --filter @pms/web typecheck`                         | Both pass.                                                                                                                                                                                                                           |
| Chrome, isolated 12-cycle fixture                                                            | 320, 375, 768, and 1440 px in both themes. Keyboard paging and focus, 44 px targets, long-name wrapping, three visible links per page, and register access pass. Back from Cycle Details restores page two at 1440 px in light mode. |

The browser fixture uses synthetic data. Live database and screen reader checks remain unverified. An isolated dev run that reused its build directory encountered a Turbopack stale-task panic. The fixture passes with a fresh build directory and the dev filesystem cache disabled.

## Files and constraints

- `web/src/features/review-cycles/components/cycle-attention.tsx` renders the queue and pager.
- `web/tests/component/cycle-attention.test.tsx` proves the cap, range, order, boundary controls, and existing cycle summaries and links.
- The existing HR-scoped data, API contracts, and database are outside this change. Commit and push only when requested.

## Opening prompt

> Read AGENTS.md and this handoff. Review the uncommitted three-row attention queue and its checks. Keep the supplied cycle order until HR defines priority. Commit or push only when asked.
