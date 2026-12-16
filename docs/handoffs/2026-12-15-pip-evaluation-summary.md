# PIP source evaluation summaries

The change is uncommitted on `feat/pip-nte-history`. The [December 14 handoff](2026-12-14-pip-nte-history.md) correctly records that the earlier payload lacked these totals. This update adds them to the staff detail response and the Source Evaluation Evidence row from design image 08.

## Contract and access

`GET /pip-plans/{id}` can return `evaluationSummaries` for automatic plans, keyed by the existing PIP source cycle ID. Each entry contains the stored `goalsComponentScore`, the frozen KPI indicator count, and the count whose frozen `isTargetMet` is explicitly false. An unknown target result counts toward the indicator total only. The evaluation name comes from the existing company-scoped cycle lookup.

PIP access is checked first. The backend verifies that the released KPI snapshot matches both the source cycle and the participant of the plan employee within the company. It applies the cycle's existing manager result visibility setting. Manual plans and evaluations without usable released KPI evidence have no summary. The employee response and the original PIP evidence contract are unchanged. Raw snapshot evidence and snapshot or participant IDs are excluded from the addition.

## Files for review

- `backend/src/modules/pip/services/pip-plans.service.ts` enriches staff reads using the existing batched lookup and reads manager visibility in one query. `pip-plans.service.spec.ts` covers totals, roles, visibility, company scope, release, and manual enrollment.
- `packages/shared-types/src/dtos/pip.schema.ts` validates the three numeric fields on the optional staff response.
- `web/src/features/pip/components/plan-detail.tsx` renders the badge and counts in the accordion header. `web/src/utils/format-score.ts` shares the existing rounding with Results through its compatible `result-words.ts` export.
- `web/tests/component/pip-pages.test.tsx` checks the closed row and the suppressed variants. `web/tests/unit/pip-plan-view.test.ts` verifies the parsed DTO fields and employee omission.

## Verification

The first focused runs had four expected backend failures and one expected web failure. The rounding regression also failed before the shared formatter was wired up. Final focused runs passed 23 backend tests and 54 web tests. The full backend suite passed 1,398 tests, and the full web suite passed 2,147. The shared-types build and all 200 shared-types tests passed. Backend and web lint and typecheck passed. The second source review found no blockers after the rounding correction.

Authenticated HTTP and signed-in browser layout remain unverified. No schema change or migration is needed. No SQL, dev-server restart, commit, or push was performed.

## Continue from here

> On `feat/pip-nte-history`, preserve the uncommitted work. With an existing signed-in session, verify the released automatic-plan summary as HR and as the current manager. Check manager visibility off, the employee view, and a manual plan. Compare the closed row at mobile and desktop widths with image 08. Keep the verification read-only.
