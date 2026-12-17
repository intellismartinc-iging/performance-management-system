# Review cycle stage visibility (Run L)

## State

Part V is implemented on `main` at `5bfddb1`, uncommitted with runs A to K. The earlier wrap-up describes Run L as pending. The user approved the stage matrix and the full-access rule for frozen scores, snapshot-based Reports, and PIP summaries. Senior developer and designer review are pending. The live migration and browser acceptance are pending.

## Decisions

- After release, the backend uses the Employee column for the subject and the Manager column for their current manager. HR keeps organization scope and sees their own matrix-backed result only after release. Existing cycles without matrix rows use their existing visibility choices and release flow.
- Each checked stage opens its submitted assessment to the corresponding audience. A partial result returns the allowed assessments, ratings, and feedback and withholds the frozen scores and KPI evidence. Reports that read snapshots and the PIP KPI chip require full access. Zero allowed stages means the result is absent from the list and returns 404 by ID.
- Peer and upward results use the existing anonymous pools and minimum. Direct review access keeps evaluator access and the earlier-answers rule. A missing cell in a stored matrix denies that stage. A legacy edit preserves retained choices and starts newly added stages unchecked until configured.
- Matrix-backed release uses the saved choices. Its confirmation shows the read-only matrix. Legacy release keeps the two existing controls. The migration adds a table and leaves legacy data in place.

## Change inventory

| Area                    | Changes                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database                | `packages/database/schema/evaluation-results.sql`, `migrations/2026-12-16-stage-visibility.sql`, and `schema.test.mjs`. Composite key leads with the cycle foreign key.                                                                                                                                                                                                                            |
| Shared types            | `dtos/review-cycle.schema.ts`, `dtos/result-visibility.schema.ts`, and `dtos/result.schema.ts` accept the matrix and the partial-result flag. `scripts/generate-rows.mjs` maps the perspective enum. Generated `rows/cycle-stage-visibility.row.ts` and `rows/index.ts` come from the schema. Contract tests cover validation and result parsing.                                                  |
| Review Cycles backend   | `cycle-stage-visibility.entity.ts`, `review-cycles.module.ts`, `create-review-cycle.dto.ts`, `review-cycles.service.ts`, `review-assessment.service.ts`, `review-readers.ts`, `result-readers.ts`, `result-visibility.ts`, and `results.service.ts`. A locked draft transaction replaces rows and records the before and after choices in audit JSON. Release records the saved matrix.            |
| Reports and PIP backend | `reports/services/readable-results.ts` and `pip/services/pip-plans.service.ts`, with regression tests and the Reports test fixture. They gate frozen snapshot scoring and the PIP summary before returning derived data.                                                                                                                                                                           |
| Web                     | `visibility-matrix.tsx`, `cycle-moved-fields.tsx`, `cycle-wizard-step-body.tsx`, `cycle-results-tab.tsx`, `result-details.tsx`, `cycle-draft.ts`, `result-reader-choices.ts`, `confirmation-dialog.tsx`, and `DESIGN.md`. Workflow and Review & Launch reuse the matrix, including the earlier-answers switch in the wizard. Partial detail uses the readable assessments and a short explanation. |

## Verification

| Check                 | Result                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database static test  | Red: missing table. Green: 32 tests pass.                                                                                                                                                                                                                                          |
| Shared contract tests | Red: two fields dropped. A follow-up red reproduced acceptance of repeated stage perspectives. Green: 202 tests pass, including generated row parity.                                                                                                                              |
| Backend focused tests | Red: seven failures covering save and reload, incomplete input, direct review, partial Results, missing cells, Reports, and PIP. Green: 316 tests pass. A later red found the matrix validation error missing its rule code. The final cycle service and DTO run passes 167 tests. |
| Backend full suite    | `pnpm --filter @pms/backend test --maxWorkers=4`, 1408 pass.                                                                                                                                                                                                                       |
| Web focused tests     | Red: six failures covering the matrix, read-only views, serialization, legacy fallback, and partial detail. The full run verifies those cases.                                                                                                                                     |
| Web full suite        | `pnpm --filter @pms/web test --maxWorkers=4`, 2658 pass.                                                                                                                                                                                                                           |
| Other checks          | `pnpm build:packages`, `pnpm lint`, `pnpm typecheck`, backend `tsc --noEmit`, and `git diff --check` pass.                                                                                                                                                                         |

The first full web run flagged a duplicate focus ring and timed out in an unrelated behavioral-template test. The matrix uses the application's focus treatment. The backend suite uses in-memory repositories. Live migration, signed-in API calls, light and dark layout, and keyboard behavior in the browser still need verification.

## Lean report

| Requirement         | Rung    | Evidence                                                                                                 | Lines written                                              |
| ------------------- | ------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Additive storage    | 4       | PostgreSQL composite primary key and transaction, plus the existing row generator                        | 27 SQL, 15 generator and generated types                   |
| Contract validation | 5 and 7 | Existing Zod and Nest validators plus one shared stage coverage rule                                     | 25 shared DTO additions, 26 Nest DTO additions             |
| Access control      | 2 and 7 | Existing role, release, and anonymity checks plus one batched visibility reader and a partial projection | 43 lines in the batch reader, 36 added to the access rules |
| Matrix              | 2 and 7 | Existing checkbox, switch, wizard and confirmation primitives plus one shared matrix                     | 68 lines in the matrix component                           |

A backfill is deferred because existing cycles resolve through the legacy choices. Revisit it if a future migration retires those columns.

## Access review

The review traced company scope and current-team membership through direct assessment reads, Results list and detail, Reports, and the PIP chip. The matrix applies before serialization. The result projection filters all three perspective-bearing collections and removes full scores and KPI evidence when access is partial. The regression suite covers denied access, a former manager, cross-company access, invalid input, and anonymous groups above and below the threshold. No issue remains in the changed paths from this review. Independent review is pending. No subagents were used.

## Migration and continuation

The senior developer reviews the database and backend changes before applying the migration. From the repository root, use the existing target database connection and run:

```sh
psql "<connection>" -v ON_ERROR_STOP=1 -f packages/database/migrations/2026-12-16-stage-visibility.sql
```

The final query in the script must return one row named `cycle_stage_visibility`:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'pms' AND table_name = 'cycle_stage_visibility';
```

Apply the migration before using the new backend. During rollout, deploy the backend before the web so older DTOs do not reject matrix writes. Keep the existing dev servers under the user's control. The implementation ran no SQL, built no backend, and left Git unstaged.

> Read AGENTS.md and this handoff. Work on main with all uncommitted changes in place. Confirm that the user applied and checked the migration. Then verify Steps 4 and 5 and the release confirmation in light and dark at phone and desktop widths. Check a released fixture with full, partial, and zero access as HR, the subject, and the current manager. Verify direct assessment reads, Results, Reports, and the PIP KPI summary. Keep browser verification read-only. The user handles sign-in and server control. Commit and push only when requested.
