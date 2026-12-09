# Handoff for cycle attention in the Notifications popover

## Objective and state

Show current HR cycle issues from the existing workspace bell. This uncommitted web change supersedes the [paged register panel](2026-12-07-review-cycle-attention-queue.md). The Review Cycles register no longer mounts or fetches attention.

## Decisions

- Reuse the workspace bell and PMS Popover, badges, buttons, pagination primitives, list memory, and date formatter. The compact queue shows up to three cycles per page in the existing API order. The list scrolls on short screens with the pager kept below it.
- Each HR open requests current issues through the no-argument server function and existing `GET /review-cycle-attention`. Repeated opens share an in-flight read. Manager and employee bells make no cycle-attention request.
- The server reader validates the API response and sends only display fields, including a blocker count. It leaves the access cookie on the server and relies on the API for HR and company scope.
- Opening a cycle closes the popover. Issues disappear on the next successful read after resolution. Failed and denied reads clear rows and offer Retry. Retry moves keyboard focus to the persistent title before loading.
- The popover shows live issues instead of stored events. A dedicated page needs a search, filtering, or history requirement. Read status and unread indicators need a stored notification lifecycle.

## Verified checks

| Check                                                                | Result                                                                                                                                                                                                                              |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused TDD before production edits                                  | Five expected failures across the bell and server reader. The separate register regression fails because the register still calls the reader.                                                                                       |
| Focused TDD after the move                                           | 22 tests pass.                                                                                                                                                                                                                      |
| Retry focus TDD                                                      | One expected failure confirms focus falls to the document body. After the fix, all 13 bell and queue tests pass, including page clamping.                                                                                           |
| `pnpm --filter @pms/web test`                                        | 136 files, 1546 tests pass.                                                                                                                                                                                                         |
| `pnpm --filter @pms/web lint` and `pnpm --filter @pms/web typecheck` | Both pass.                                                                                                                                                                                                                          |
| Chrome with a local 12-cycle fixture                                 | 320, 375, 768, and 1440 px in both themes. Lazy loading, three-row cap, short-screen list scroll, reachable pager, keyboard paging, Escape, fresh results on reopen, source navigation, and denied refresh and keyboard retry pass. |
| Second review and security check                                     | The keyboard focus finding is resolved. Existing HR and company scope apply. The reader excludes detailed blocker text from the client payload. No remaining actionable finding.                                                    |

The Chrome check uses synthetic data and an isolated Next server. Live database and screen reader checks remain unverified. The register component test uses jsdom and emits React warnings for async Server Components. The Chrome check verifies the actual register with Next.

## Files and constraints

- `web/src/layouts/workspace-notifications.tsx` owns the bell and read lifecycle. `workspace-layout.tsx` supplies the display role.
- `web/src/features/review-cycles/components/cycle-attention.tsx` holds the paged rows. The feature's `attention-action.ts` and `attention-reader.ts` connect the existing API.
- `web/src/app/(workspace)/review-cycles/page.tsx` drops the register attention slot. The shared listing components keep their existing lead props.
- The web bell, register, queue, and reader tests cover the change. Commit or push only when requested.

## Opening prompt

> Read AGENTS.md and this handoff. Check the uncommitted notification popover change. Keep cycle attention in the bell and preserve the existing HR and company scope. Commit or push only when I ask.
