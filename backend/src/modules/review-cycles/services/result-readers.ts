import type { EvaluatorType, StageVisibility } from '@pms/shared-types';

/** Who reads the reviews and results of a cycle, beside the evaluator and HR. */
export interface Readers {
  employeeVisible: boolean;
  managerVisible: boolean;
  /** The reviewer of a later manager or HR stage reads the submitted answers of an earlier one. */
  earlierAnswersVisible: boolean;
}

/**
 * A cycle with no stored choice: the employee and the manager read what the release opens, and
 * earlier answers stay closed, so no running review opens by itself.
 */
export const UNCHOSEN: Readers = { employeeVisible: true, managerVisible: true, earlierAnswersVisible: false };

/** The new choice over the stored one: a value that is left out changes nothing. */
export function readersOf(chosen: Partial<Readers>, stored: Readers | null): Readers {
  const current = stored ?? UNCHOSEN;
  return {
    employeeVisible: chosen.employeeVisible ?? current.employeeVisible,
    managerVisible: chosen.managerVisible ?? current.managerVisible,
    earlierAnswersVisible: chosen.earlierAnswersVisible ?? current.earlierAnswersVisible,
  };
}

interface ReleasedReader {
  actorId: string | null;
  employeeId: string;
  team: ReadonlySet<string>;
}

/** The subject takes the Employee column even when they also manage people. */
function readerColumn({ actorId, employeeId, team }: ReleasedReader): 'employeeVisible' | 'managerVisible' | null {
  if (actorId === employeeId) return 'employeeVisible';
  return actorId && team.has(employeeId) ? 'managerVisible' : null;
}

export function readsAfterRelease(
  viewer: ReleasedReader & { readers: Readers },
  perspective: EvaluatorType,
  matrix: readonly StageVisibility[],
): boolean {
  const column = readerColumn(viewer);
  if (!column) return false;
  if (matrix.length === 0) return viewer.readers[column];
  return matrix.find((choice) => choice.perspective === perspective)?.[column] === true;
}

export interface ResultVisibility {
  readers: Readers;
  matrix: readonly StageVisibility[];
  stages: readonly EvaluatorType[];
}

/** Full scores can reveal the contribution of an assessment that the viewer cannot read. */
export function releasedResultAccess(viewer: ReleasedReader, visibility?: ResultVisibility): 'full' | 'partial' | 'none' {
  const column = readerColumn(viewer);
  if (!column) return 'none';
  const { matrix, stages, readers } = visibility ?? { matrix: [], stages: [], readers: UNCHOSEN };
  if (matrix.length === 0) return readers[column] ? 'full' : 'none';
  const allowed = stages.filter((perspective) => readsAfterRelease({ ...viewer, readers }, perspective, matrix));
  if (allowed.length === 0) return 'none';
  return allowed.length === stages.length ? 'full' : 'partial';
}
