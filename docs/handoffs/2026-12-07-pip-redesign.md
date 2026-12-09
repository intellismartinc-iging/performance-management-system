# Handoff for the PIP register and staff plan dialog

## Objective and checkout

Apply the eight designer references to the PIP staff register and plan dialog. Local `main` fast-forwards to PR #19 at `07bf5ea`. The redesign is uncommitted on `feat/pip-redesign` in the sibling `performance-management-system-pip-redesign` worktree. The original notification branch stays at `e77841f`. All 14 original files match their SHA-256 hashes and both stash IDs match the pre-update manifest.

## Implementation and decisions

- The staff register uses existing PMS metric cards, filter bar, data table, table card, pager, and list memory. Manual Enrollment opens the existing form in a dialog. Employees retain their existing own-plan list and detail actions.
- `GET /pip-plans` adds six fields. The service scopes plans first, then reads weeks, assessment IDs, and sources in batches. The date comparison follows Manila time and subject redactions still apply. Roll out the backend before the web. No SQL change is needed.
- The register opens the selected plan through `/pip?plan=<guid>`. Row links skip prefetch so only selecting a plan requests detail. The standalone `/pip/[plan-id]` route still works. The dialog pins its header and footer and scrolls its body.
- Draft and Awaiting Planning use the pencil tooltip. Active uses the plus when an uncovered source or follow-up is eligible. Active has Cancel PIP and Close Plan in the footer. Awaiting Planning displays disabled Activate PIP because the API requires Draft. Terminal states have only Close.
- Activation and cancellation reuse the shared confirmation dialogs and existing server actions. Failed footer actions focus the blocker feedback. Modal tooltips use the shared tooltip with a portal container inside the dialog.
- The overview, coverage, evidence, weekly cards, and history show the fields available from the API. Evaluation and indicator display names, aggregate scores, actor display names, and automatic referral remain deferred.

## Verification

| Check                                                | Result                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backend PIP list red and green                       | 1 expected failure for missing metrics, then 17 pass.                                                                                                                                                                                                                                                                                            |
| Web PIP register and dialog red and green            | 6 expected failures for the missing redesign, then 22 pass. Coverage and footer feedback add targeted regressions. Final focused register and reader run passes 28 tests.                                                                                                                                                                        |
| `pnpm test`                                          | 184 shared-types, 1231 backend, and 1710 web tests pass.                                                                                                                                                                                                                                                                                         |
| `pnpm --filter @pms/database test`                   | 29 pass.                                                                                                                                                                                                                                                                                                                                         |
| `pnpm build:packages`, `pnpm lint`, `pnpm typecheck` | Pass.                                                                                                                                                                                                                                                                                                                                            |
| Isolated Chrome fixture                              | 320, 375, 768, and 1440 px in light and dark. Scroll geometry, pencil tooltip hover and keyboard focus, confirmation dismissal, Escape and row focus pass. Desktop also verifies plus tooltip, Back and list search state, awaiting-planning coverage and configuration, terminal closure controls, and cancellation refreshing the open dialog. |
| Second review                                        | Scope and redactions verified. Feedback focus fixed and covered. Close and Back row focus verified in Chrome.                                                                                                                                                                                                                                    |

Chrome uses synthetic API data. Live database and screen reader checks are unverified. No app writes run against the live backend.

## Files and next prompt

The API contract update is in `docs/api-contracts.md`. The backend service, shared PIP schema, PIP route and components, existing tooltip, and PIP tests hold the code changes. Commit and push only when requested.

> Continue in the PIP redesign worktree on feat/pip-redesign. Read AGENTS.md and this handoff. Keep the notification checkout intact. When releasing, deploy the additive backend response before the web. Commit or push only when asked.
