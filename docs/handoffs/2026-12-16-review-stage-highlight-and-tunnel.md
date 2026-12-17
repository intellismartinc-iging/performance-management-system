# Handoff: the active stage of Review Details, and dev tunnel logins (2026-12-16)

## Objective

Two requests of the user. On Review Details, the highlighted card of Evaluation Overview was not the review on screen. The designer could not log in through a VS Code dev tunnel.

## State

Done and uncommitted on `main` (`5bfddb1`), with the uncommitted work of the cycle wizard runs A to D. Stay on `main`; commit and push nothing until the user asks.

Seen in a browser as HR on localhost, read only: on "ZZ demo three roles", the Manager review marks Manager Assessment, a click on Self-Assessment moves the mark, and dark mode shows it. Login on localhost still works after the config change.

Not verified: a login through the tunnel itself (a test account is used on localhost only). A probe of the dev server with a forwarded host and the origin `localhost:3000` answered 500 before the change and 400 after it (an unknown action, past the origin check); another origin still answers 500.

## The active stage

| Before                                                                | Now                                                                                                                                                              |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The first stage that was not submitted, or the last one when all were | The review that is open. The API gives `isCurrent`; for a peer or upward review, which the API never marks (Res-008), the perspective of the page finds the card |

A locked open review keeps the old rule, so HR whose review waits still sees where the work stands.

This supersedes "The active stage follows the work, not the open review" of `2026-12-02-stage-cards-hr-view.md`, for a review that is not locked.

The active card was also paler than a finished card beside it (5 percent against 10). It now has a 10 percent `primary` wash, a `primary` border, and a 1 px ring. A stage in progress keeps the white card and the light blue border of the design.

## Dev tunnel logins

The tunnel serves the dev server on a public host and passes `localhost:3000` on as the origin, so Next refused the server action of the login. `web/next.config.ts` is now a function of the phase: in `next dev` only, `serverActions.allowedOrigins` holds `localhost:3000`. A build accepts no other origin (`tests/unit/next-config.test.ts`). No tunnel address is in the repository.

`allowedDevOrigins` is not set: the reported log showed no blocked dev resource. If the terminal reports a blocked cross-origin request for the tunnel host, that is the next setting.

A tunnel with public visibility lets anyone with the address reach the dev app and its test accounts. Prefer a private tunnel with a sign-in, and close it after the review.

## Security

One access rule is wider, in development only: the origin check of server actions also takes `localhost:3000`. The check matters only when the forwarded host differs from the origin, which is tunnel traffic, and the tunnel rewrites the origin. It may rewrite every origin, so through an open tunnel assume that a cross-site POST passes this check. The session cookie is `sameSite: "lax"`, so a cross-site POST carries no session and cannot act as a logged-in person; a forged login stays possible. Not verified: whether the browser treats another `devtunnels.ms` address as cross-site. A private tunnel closes both. No new action, endpoint, input, or dependency. Overall risk: low, development only.

## Modules changed that I do not own

The senior developer owns `review-cycles`: `components/review-assessment-header`. Shared config: `web/next.config.ts`.

For their review: `review-stage-cards.ts` never marks an anonymous card as the caller's (Res-008), and the web now marks the peer or upward card by the perspective of the page. The header of that page already names the assessment, so the mark tells the reader nothing new.

## Checks

| Command                                  | Result                     |
| ---------------------------------------- | -------------------------- |
| `pnpm --filter @pms/web exec vitest run` | 206 files, 2467 tests pass |
| `pnpm lint`, `pnpm typecheck`            | exit 0                     |
| `pnpm --filter @pms/web build`           | compiles, 39 static pages  |

Failing runs first: the stage tests (3 failed). The config test failed at first only because the config was not yet a function, so it was proven by making every phase accept the origin (2 failed), then restored.

## Prompt to continue

> Read `AGENTS.md` and this handoff. The work is uncommitted on `main`, with the cycle wizard runs A to D (their handoffs are beside this one). Do not commit until asked, and create no branch.
