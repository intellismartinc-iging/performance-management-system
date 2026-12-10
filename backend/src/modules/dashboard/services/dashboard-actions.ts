import type { DashboardActionDto, DashboardDeadlineDto, DashboardDto } from '@pms/shared-types';
import type { Cycle } from '../../review-cycles/entities/cycle.entity.js';
import { permissionsOf } from '../../review-cycles/services/accomplishment-rules.js';
import { dayOf } from '../../review-cycles/services/cycle-facts.js';
import { recordsInScope, tasksOf, type DashboardFacts, type Task } from './dashboard-facts.js';

const LIST_SIZE = 3;
type ActionKind = DashboardActionDto['kind'];

/** One piece of open work, before it is written for the caller. */
interface Work {
  kind: ActionKind;
  targetId: string;
  cycle: Cycle;
  /** The person the work is about, when the caller may name them. */
  subjectId: string | null;
  goalCount: number | null;
  due: Date | null;
  isOpen: boolean;
}

/** The earliest first; work with no date goes last. */
const byDue = (a: { due: Date | null }, b: { due: Date | null }) =>
  (a.due?.getTime() ?? Number.MAX_SAFE_INTEGER) - (b.due?.getTime() ?? Number.MAX_SAFE_INTEGER);

const ASSESSMENT_OF_VIEW = { hr: 'hr', manager: 'manager', employee: 'self' } as const;

function assessmentsOf(facts: DashboardFacts): Work[] {
  const perspective = ASSESSMENT_OF_VIEW[facts.view];
  const open = (task: Task) => task.isMine && !task.isDone && task.cycle.state === 'active' && task.perspective === perspective;
  return tasksOf(facts)
    .filter(open)
    .map((task) => ({
      kind: `${perspective}_assessment` as const,
      targetId: task.assignment.assignmentId,
      cycle: task.cycle,
      subjectId: perspective === 'self' ? null : (task.participant?.employeeId ?? null),
      goalCount: null,
      due: task.assignment.deadline,
      isOpen: task.assignment.state !== 'locked',
    }));
}

/** The reports a manager can decide on now, or the own reports an employee still has to send. */
function reportsOf(facts: DashboardFacts): Work[] {
  if (facts.view === 'hr') return [];
  const isOwn = facts.view === 'employee';
  const relation = { isOwn, isCurrentManager: !isOwn };
  const cycles = new Map(facts.cycles.map((cycle) => [cycle.cycleId, cycle]));

  return recordsInScope(facts).flatMap((record): Work[] => {
    const cycle = cycles.get(record.cycleId);
    if (cycle?.state !== 'active') return [];
    const permissions = permissionsOf(record, cycle, relation, facts.now);
    const base = { targetId: record.accomplishmentId, cycle };

    if (!isOwn) {
      if (!permissions.canDecide) return [];
      return [{ ...base, kind: 'verify_goals', subjectId: record.employeeId, goalCount: facts.sentValues.get(record.accomplishmentId) ?? 0, due: cycle.verificationDeadline, isOpen: true }];
    }
    if (record.status !== 'draft' && record.status !== 'returned') return [];
    // A returned report is corrected until the verification deadline.
    const due = record.status === 'draft' ? (cycle.accomplishmentDeadline ?? cycle.verificationDeadline) : cycle.verificationDeadline;
    return [{ ...base, kind: 'goal_report', subjectId: null, goalCount: null, due, isOpen: permissions.canEdit }];
  });
}

/** A cycle that HR has not finished setting up. It is due on its activation date, when it has one. */
function setupsOf(facts: DashboardFacts): Work[] {
  if (facts.view !== 'hr') return [];
  return facts.cycles
    .filter((cycle) => cycle.state === 'draft')
    .map((cycle) => ({
      kind: 'cycle_setup',
      targetId: cycle.cycleId,
      cycle,
      subjectId: null,
      goalCount: null,
      due: cycle.activationDate ? new Date(`${cycle.activationDate}T00:00:00+08:00`) : null,
      isOpen: true,
    }));
}

/** A manager also owes a verification in each running cycle where a report of the team is not verified. */
function verificationDeadlinesOf(facts: DashboardFacts): { kind: DashboardDeadlineDto['kind']; cycle: Cycle; due: Date | null }[] {
  if (facts.view !== 'manager') return [];
  const unverified = new Set(recordsInScope(facts).filter((record) => record.status !== 'verified').map((record) => record.cycleId));
  return facts.cycles
    .filter((cycle) => cycle.state === 'active' && unverified.has(cycle.cycleId))
    .map((cycle) => ({ kind: 'goal_verification', cycle, due: cycle.verificationDeadline }));
}

function deadlinesOf(facts: DashboardFacts, work: readonly Work[]): DashboardDeadlineDto[] {
  const own = work.flatMap(({ kind, cycle, due }) => (kind === 'cycle_setup' || kind === 'verify_goals' ? [] : [{ kind, cycle, due }]));
  const today = dayOf(facts.now);
  const upcoming = [...own, ...verificationDeadlinesOf(facts)]
    .filter((entry) => entry.due !== null && dayOf(entry.due) >= today)
    .sort(byDue);
  const once = new Map(
    upcoming.map(({ kind, cycle, due }) => [`${kind}|${cycle.cycleId}|${due?.getTime()}`, { kind, cycleName: cycle.name, dueDate: due!.toISOString() }]),
  );
  return [...once.values()].slice(0, LIST_SIZE);
}

/** What is due from today. The period filter does not apply: both lists show present work. */
export function workListsOf(facts: DashboardFacts): Pick<DashboardDto, 'nextActions' | 'deadlines'> {
  const work = [...assessmentsOf(facts), ...reportsOf(facts), ...setupsOf(facts)].sort(byDue);

  return {
    nextActions: work.slice(0, LIST_SIZE).map(({ cycle, subjectId, due, ...action }) => {
      const subject = subjectId ? facts.people.get(subjectId) : undefined;
      return {
        ...action,
        cycleId: cycle.cycleId,
        cycleName: cycle.name,
        subjectName: subject ? `${subject.firstName} ${subject.lastName}` : null,
        subjectCode: subject?.employeeCode ?? null,
        dueDate: due?.toISOString() ?? null,
      };
    }),
    deadlines: deadlinesOf(facts, work),
  };
}
