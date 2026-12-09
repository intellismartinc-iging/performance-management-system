# Handoff: PIP redesign and cycle attention, pulled onto PR 20 (2026-12-09)

## Objective

Bring two finished pieces of work onto the latest `main` and propose them in one pull request:

- PIP register and plan dialog: [2026-12-07-pip-redesign.md](2026-12-07-pip-redesign.md).
- Review Cycles attention in the notification bell: [2026-12-07-review-cycle-attention-notifications.md](2026-12-07-review-cycle-attention-notifications.md), which supersedes the queue and panel handoffs.

## State

Branch `feat/pip-redesign-and-cycle-attention` on the fork, based on `6ab03a0` (PR 20, app header and avatar menu). Proposed to `main` of `iti-vin`.

| Check (after the pull)                               | Result                     |
| ---------------------------------------------------- | -------------------------- |
| `@pms/database`                                      | 29 pass                    |
| `@pms/shared-types`                                  | 184 pass                   |
| Backend                                              | 56 files, 1235 tests pass  |
| Web                                                  | 150 files, 1742 tests pass |
| `pnpm build:packages`, `pnpm typecheck`, `pnpm lint` | Pass                       |

## The pull

- A backup of the work is kept in the stash "pre-pull 2026-12-09: PIP redesign and cycle attention". Every file of it came back.
- One conflict: `web/src/layouts/workspace-layout.tsx`. The header of PR 20 stays (no department, no clock, a Settings popover). Its placeholder bell is replaced by `WorkspaceNotifications`, which shows cycle attention to HR.
- `web/tests/component/workspace-notifications.test.tsx` dropped the `departmentName` prop that PR 20 removed.

## For the reviewers

- The PIP module belongs to the senior developer. Please review it.
- `components/ui/dialog.tsx` and `components/ui/tooltip.tsx` change every dialog and tooltip of the app.
- `GET /pip-plans` adds six fields. Deploy the backend before the web.

## Corrections to older handoffs

- `2026-12-31-review-cycle-attention-panel.md` carries a wrong date: it was written before 2026-12-07.
- `2026-12-07-pip-redesign.md` names a sibling worktree. None existed: the work was in this checkout, and the local branch `feat/pip-redesign` has no commit.

## Not verified

- This session only re-ran the checks after the pull. The browser checks and reviews are those of the two handoffs above.
- No browser check of the new header with the bell after the merge.
- No write against the live backend, no screen reader.

## Opening prompt

> Read `docs/handoffs/2026-12-09-pip-and-cycle-attention-pull-request.md`. The PIP redesign and the cycle attention bell are proposed to `main`. Check the review comments, then ask me before any write in the browser.
