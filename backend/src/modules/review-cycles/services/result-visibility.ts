import type { EvaluatorType } from '@pms/shared-types';
import { In, type EntityManager } from 'typeorm';
import { CycleResultVisibility } from '../entities/cycle-result-visibility.entity.js';
import { CycleStageVisibility } from '../entities/cycle-stage-visibility.entity.js';
import { CycleStage } from '../entities/cycle-stage.entity.js';
import { UNCHOSEN, type ResultVisibility } from './result-readers.js';

/** Read choices in batches for cycle IDs already scoped by the caller. */
export async function resultVisibilityOf(
  db: Pick<EntityManager, 'getRepository'>,
  cycleIds: readonly string[],
): Promise<Map<string, ResultVisibility>> {
  if (cycleIds.length === 0) return new Map();
  const where = { cycleId: In([...new Set(cycleIds)]) };
  const [legacy, rows] = await Promise.all([
    db.getRepository(CycleResultVisibility).find({ where }),
    db.getRepository(CycleStageVisibility).find({ where }),
  ]);
  const stageByCycle = new Map<string, EvaluatorType[]>();
  const matrixByCycle = new Map<string, CycleStageVisibility[]>();
  for (const row of rows) {
    const matrix = matrixByCycle.get(row.cycleId) ?? [];
    matrix.push(row);
    matrixByCycle.set(row.cycleId, matrix);
  }
  if (matrixByCycle.size > 0) {
    const stages = await db.getRepository(CycleStage).find({
      where: { cycleId: In([...matrixByCycle.keys()]) },
      select: { cycleId: true, perspective: true },
    });
    for (const { cycleId, perspective } of stages) {
      const configured = stageByCycle.get(cycleId) ?? [];
      configured.push(perspective);
      stageByCycle.set(cycleId, configured);
    }
  }
  const legacyByCycle = new Map(legacy.map((row) => [row.cycleId, row]));
  return new Map(cycleIds.map((cycleId) => [cycleId, {
    readers: legacyByCycle.get(cycleId) ?? UNCHOSEN,
    matrix: matrixByCycle.get(cycleId) ?? [],
    stages: stageByCycle.get(cycleId) ?? [],
  }]));
}
