# NTE audit history access

The backend fix is uncommitted on `feat/pip-nte-history`. It resolves the medium NTE finding in the [PIP, NTE, and template history handoff](2026-12-14-pip-nte-history.md). The senior developer owns 202 Files and can review the changes below.

## Access rule

`GET /nte-notices/{id}/history` requires HR authorization and a notice in the authenticated caller's company. When the caller is the notice subject, the service returns the same 404 used for missing and out-of-company notices. It checks the authenticated employee ID before reading audit events. The rule applies to every notice status. Existing subject access to the notice itself, read receipts, and explanations retains its current rules.

## Changed files

- [NTE notice service](../../backend/src/modules/202-files/services/nte-notices.service.ts#L237) applies the subject check after the company-scoped lookup.
- [NTE notice controller](../../backend/src/modules/202-files/controllers/nte-notices.controller.ts#L124) documents the endpoint and its 404 response in OpenAPI.
- [NTE notice service spec](../../backend/src/modules/202-files/services/nte-notices.service.spec.ts#L372) covers five statuses with audit data present and asserts that a denied call never queries the audit table. Existing tests cover same-company HR, cross-company, and manager behavior.

## Verification

| Check                                                                                                   | Result                                                                                    |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm --filter @pms/backend test src/modules/202-files/services/nte-notices.service.spec.ts -t history` | Red. Five cases return audit data where 404 is expected.                                  |
| `pnpm --filter @pms/backend test src/modules/202-files`                                                 | Green. 51 tests pass across three files.                                                  |
| `pnpm --filter @pms/backend test`                                                                       | 1,393 tests pass across 68 files.                                                         |
| `pnpm --filter @pms/backend lint`                                                                       | Pass.                                                                                     |
| `pnpm --filter @pms/backend exec tsc --noEmit -p tsconfig.json`                                         | Pass.                                                                                     |
| Second review                                                                                           | The subject check matches the web policy and preserves the prior role and company checks. |

Live authenticated HTTP verification remains open. No server restart, database connection, SQL, commit, or push is part of this fix. The low data-minimization findings remain in the earlier handoff.

> Continue on `feat/pip-nte-history`. Read `AGENTS.md` and this handoff. Verify the history endpoint with the user's signed-in session after the running backend loads the fix. Check 404 on an HR user's own notice, a successful read on another authorized notice, and denial for non-HR. Preserve the uncommitted work.
