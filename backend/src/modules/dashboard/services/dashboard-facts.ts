import type { DashboardQueryDto, DashboardView, EvaluatorType } from '@pms/shared-types';
import type { EmployeeDomain } from '../../employees/entities/employee-domain.entity.js';
import type { PipPlan } from '../../pip/entities/pip-plan.entity.js';
import type { Accomplishment } from '../../review-cycles/entities/accomplishment.entity.js';
import type { Assignment } from '../../review-cycles/entities/assignment.entity.js';
import type { CycleParticipant } from '../../review-cycles/entities/cycle-participant.entity.js';
import type { Cycle } from '../../review-cycles/entities/cycle.entity.js';
import { dayOf } from '../../review-cycles/services/cycle-facts.js';
import { isOverdue } from '../../review-cycles/services/reviews.service.js';
import { PARTICIPANT_CYCLE_STATES } from '../../review-cycles/services/viewer.js';

/** Everything one dashboard is counted from, already limited to the company of the caller. */
export interface DashboardFacts {
  view: DashboardView;
  actorId: string | null;
  /** The employees whom a manager manages today. */
  team: ReadonlySet<string>;
  cycles: readonly Cycle[];
  assignments: readonly Assignment[];
  participants: ReadonlyMap<string, CycleParticipant>;
  perspectives: ReadonlyMap<string, EvaluatorType>;
  /** The stage deadlines of each cycle. Every assignment takes the deadline of its stage. */
  stageDeadlines: ReadonlyMap<string, readonly (Date | null)[]>;
  records: readonly Accomplishment[];
  people: ReadonlyMap<string, EmployeeDomain>;
  plans: readonly PipPlan[];
  excludedPlanIds: ReadonlySet<string>;
  /** How many values were sent, by accomplishment record. */
  sentValues: ReadonlyMap<string, number>;
  now: Date;
}

/** One assignment with what the dashboard asks about it. */
export interface Task {
  assignment: Assignment;
  cycle: Cycle;
  participant: CycleParticipant | undefined;
  perspective: EvaluatorType | undefined;
  isMine: boolean;
  isDone: boolean;
  isOverdue: boolean;
}

export function tasksOf(facts: DashboardFacts): Task[] {
  const cycles = new Map(facts.cycles.map((cycle) => [cycle.cycleId, cycle]));
  return facts.assignments.flatMap((assignment) => {
    const cycle = cycles.get(assignment.cycleId);
    if (!cycle) return [];
    return [
      {
        assignment,
        cycle,
        participant: facts.participants.get(assignment.participantId),
        perspective: facts.perspectives.get(assignment.stageId),
        isMine: facts.actorId !== null && assignment.evaluatorId === facts.actorId,
        isDone: assignment.state === 'submitted' || assignment.state === 'completed',
        isOverdue: isOverdue(assignment, cycle, facts.now),
      },
    ];
  });
}

/**
 * Whether the window of a cycle touches the period, both days included. The window runs from the start
 * of the evaluation to the latest of its end, the verification deadline, and the stage deadlines, all
 * as days in Manila.
 */
export function touchesPeriod(cycle: Cycle, stageDeadlines: readonly (Date | null)[], { from, to }: DashboardQueryDto): boolean {
  const ends = [cycle.verificationDeadline, ...stageDeadlines].flatMap((deadline) => (deadline ? [dayOf(deadline)] : []));
  const end = [cycle.evaluationEnd, ...ends].sort().at(-1) ?? cycle.evaluationEnd;
  return cycle.evaluationStart <= to && end >= from;
}

/** The running and finished cycles of the period. */
export function cyclesInPeriod(facts: DashboardFacts, period: DashboardQueryDto): Map<string, Cycle> {
  const inPeriod = facts.cycles.filter(
    (cycle) => PARTICIPANT_CYCLE_STATES.includes(cycle.state) && touchesPeriod(cycle, facts.stageDeadlines.get(cycle.cycleId) ?? [], period),
  );
  return new Map(inPeriod.map((cycle) => [cycle.cycleId, cycle]));
}

export function isTeamMember(facts: DashboardFacts, employeeId: string | undefined): boolean {
  return employeeId !== undefined && employeeId !== facts.actorId && facts.team.has(employeeId);
}

/** The reports of the view: the company for HR, the team for a manager, the own for an employee. */
export function recordsInScope(facts: DashboardFacts): Accomplishment[] {
  return facts.records.filter((record) => {
    if (facts.view === 'hr') return true;
    if (facts.view === 'manager') return isTeamMember(facts, record.employeeId);
    return record.employeeId === facts.actorId;
  });
}

/** The reviews of the view: all for HR, those about the team for a manager, those an employee answers. */
export function tasksInScope(facts: DashboardFacts, tasks: readonly Task[]): Task[] {
  return tasks.filter((task) => {
    if (facts.view === 'hr') return true;
    if (facts.view === 'manager') return isTeamMember(facts, task.participant?.employeeId);
    return task.isMine;
  });
}
