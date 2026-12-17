-- Expand the cycle visibility schema. Existing choices stay in cycle_result_visibility.

BEGIN;

CREATE TABLE IF NOT EXISTS pms.cycle_stage_visibility (
    cycle_id         uuid NOT NULL REFERENCES pms.cycles(cycle_id) ON DELETE CASCADE,
    perspective      text NOT NULL CHECK (perspective IN ('self','manager','hr','peer','upward')),
    employee_visible boolean NOT NULL,
    manager_visible  boolean NOT NULL,
    PRIMARY KEY (cycle_id, perspective)
);

COMMIT;

-- Expected: one row.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'pms' AND table_name = 'cycle_stage_visibility';
