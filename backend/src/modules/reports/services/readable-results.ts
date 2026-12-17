import { CycleParticipant } from '../../review-cycles/entities/cycle-participant.entity.js';
import { Cycle } from '../../review-cycles/entities/cycle.entity.js';
import { EvaluationSnapshot } from '../../review-cycles/entities/evaluation-snapshot.entity.js';
import { resultAccess } from '../../review-cycles/services/results.service.js';
import { resultVisibilityOf } from '../../review-cycles/services/result-visibility.js';
import { findIn, type ReportContext } from './report-kit.js';

export interface ReadableResult {
  snapshot: EvaluationSnapshot;
  cycle: Cycle;
  employeeId: string;
}

/** The finalized results about the subjects of the reader, as the results pages would show them. */
export async function readableResults({ db, reader, people }: ReportContext): Promise<ReadableResult[]> {
  const cycles = await db.getRepository(Cycle).find({ where: { company: reader.company } });
  const cycleById = new Map(cycles.map((cycle) => [cycle.cycleId, cycle]));
  const snapshots = await findIn(db, EvaluationSnapshot, 'cycleId', cycleById.keys());
  const [participants, visibility] = await Promise.all([
    findIn(db, CycleParticipant, 'participantId', snapshots.map((row) => row.participantId)),
    resultVisibilityOf(db, snapshots.filter((row) => row.releasedAt !== null).map((row) => row.cycleId)),
  ]);
  const employeeOf = new Map(participants.map((row) => [row.participantId, row.employeeId]));

  return snapshots.flatMap((snapshot) => {
    const cycle = cycleById.get(snapshot.cycleId);
    const employeeId = employeeOf.get(snapshot.participantId);
    if (!cycle || !employeeId || !people.has(employeeId)) return [];
    const found = { snapshot, cycle, employeeId };
    return resultAccess(reader, found, reader.team, visibility.get(cycle.cycleId)) === 'full' ? [found] : [];
  });
}
