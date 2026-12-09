# Handoff for the Review Cycles attention panel

## Objective and state

Give HR a compact list of cycles that need attention above the Review Cycles register. The change is uncommitted on `main`, based on `8b8204b`.

## Decisions

- Keep the existing PMS section and reuse `StatusBadge`. Compact rows show the cycle name and status together at desktop widths. Badges wrap below the name on narrow screens.
- Preserve the API order. Show three rows and one native disclosure for the remainder so the default panel height stays bounded. Defer pagination until the expanded list becomes hard to use.
- Show positive overdue counts only. Active cycle links open Progress. Scheduled cycles show the blocked status, date, and count. The existing Cycle Details page lists every blocker.
- Keep the web component server-rendered. Native disclosure supplies keyboard and open-state behavior. The existing scoped endpoint supplies all data.

## Verified checks

| Check                                                                                        | Result                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm --filter @pms/web test tests/component/cycle-attention.test.tsx` before implementation | 4 fail, 3 pass. The badges, blocker summary, and overflow cutoff are missing.                                                                                                                                                                    |
| Same command after implementation                                                            | 7 pass.                                                                                                                                                                                                                                          |
| `pnpm --filter @pms/web test`                                                                | 134 files, 1534 tests pass.                                                                                                                                                                                                                      |
| `pnpm --filter @pms/web lint` and `pnpm --filter @pms/web typecheck`                         | Both exit 0.                                                                                                                                                                                                                                     |
| Isolated Chrome fixture                                                                      | 320, 375, 768, and 1440 px in both themes. Long-name wrap, 44 px targets, visible keyboard focus, collapse and expand, and register access pass with 12 cycles. Back from a scheduled overflow link restores expansion at 1440 px in light mode. |
| Second review                                                                                | No actionable findings. The existing HR scope, server-side DTO checks, and same-origin links apply.                                                                                                                                              |

The browser fixture uses synthetic data and local services. The live database and a screen reader remain unverified. The isolated Next.js smoke uses the normal TypeScript config because the generated alternate config under the build directory is not resolved by Turbopack.

## Files and constraints

- `web/src/features/review-cycles/components/cycle-attention.tsx` holds the panel and rows.
- `web/tests/component/cycle-attention.test.tsx` covers positive counts, blocker summaries, links, cutoff, order, empty, and failure states.
- This handoff and its index entry document the change.
- Use the existing layout and design tokens. Keep work on the web side. Ask before committing, pushing, or writing to a database.

## Opening prompt

> Read AGENTS.md and this handoff. Check the uncommitted CycleAttention changes and the recorded tests. Preserve the three-row preview and linked blocker details. Commit or push only when I ask.
