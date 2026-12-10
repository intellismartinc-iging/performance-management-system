import type { DashboardDto, DashboardMetric, DashboardQueryDto, PipStatus } from '@pms/shared-types';
import { accessOf } from '../../pip/services/pip-access.js';
import type { Accomplishment } from '../../review-cycles/entities/accomplishment.entity.js';
import { isWindowOpen } from '../../review-cycles/services/accomplishment-rules.js';
import { evaluationTypeOf } from '../../review-cycles/services/reviews.service.js';
import { cyclesInPeriod, isTeamMember, recordsInScope, tasksInScope, tasksOf, type DashboardFacts, type Task } from './dashboard-facts.js';

type Counts = Pick<DashboardDto, 'metrics' | 'goalStatus' | 'reviewStatus' | 'progress'>;
type Progress = DashboardDto['progress'];

const DEPARTMENT_ROWS = 5;
const PLAN_ROWS: readonly { key: string; state: PipStatus[]; excluded?: boolean }[] = [
  { key: 'awaiting_planning', state: ['awaiting_planning', 'draft'] },
  { key: 'active', state: ['active'] },
  { key: 'completed', state: ['completed'], excluded: false },
  { key: 'completed_with_exclusions', state: ['completed'], excluded: true },
  { key: 'not_met', state: ['not_met'] },
  { key: 'cancelled', state: ['cancelled'] },
];

const isPending = (task: Task) => !task.isDone && !task.isOverdue;
const ratio = (key: string, tasks: readonly Task[]) => ({ key, done: tasks.filter((task) => task.isDone).length, total: tasks.length });

/** The cards count the active cycles of the period: the work that is open now. */
function metricsOf(facts: DashboardFacts, tasks: readonly Task[], records: readonly Accomplishment[]): DashboardDto['metrics'] {
  const metric = (key: DashboardMetric, value: number) => ({ key, value });
  const mine = tasks.filter((task) => task.isMine);
  switch (facts.view) {
    case 'hr':
      return [
        metric('active_assessments', tasks.length),
        metric('pending_assessments', tasks.filter(isPending).length),
        metric('overdue_assessments', tasks.filter((task) => task.isOverdue).length),
        metric('completed_assessments', tasks.filter((task) => task.isDone).length),
      ];
    case 'manager': {
      const waiting = records.filter((record) => record.status === 'submitted');
      const cycles = new Map(facts.cycles.map((cycle) => [cycle.cycleId, cycle]));
      const late = waiting.filter((record) => {
        const cycle = cycles.get(record.cycleId);
        return cycle !== undefined && !isWindowOpen(cycle, facts.now);
      });
      return [
        metric('assigned_assessments', mine.length),
        metric('pending_assessments', mine.filter(isPending).length),
        metric('awaiting_verification', waiting.length),
        metric('overdue_work', mine.filter((task) => task.isOverdue).length + late.length),
      ];
    }
    case 'employee':
      return [
        metric('assigned_goals', records.length),
        metric('pending_goals', records.filter((record) => record.status === 'draft' || record.status === 'returned').length),
        metric('pending_assessments', mine.filter(isPending).length),
        metric('overdue_assessments', mine.filter((task) => task.isOverdue).length),
      ];
  }
}

function goalStatusOf(records: readonly Accomplishment[]): DashboardDto['goalStatus'] {
  const counts = { draft: 0, submitted: 0, returned: 0, verified: 0 };
  for (const record of records) counts[record.status] += 1;
  return counts;
}

/** HR reads the stored state. The others see work that is late apart from the state it was left in. */
function reviewStatusOf(facts: DashboardFacts, tasks: readonly Task[]): DashboardDto['reviewStatus'] {
  const counts = { not_started: 0, in_progress: 0, submitted: 0, completed: 0, locked: 0, overdue: 0 };
  for (const task of tasks) counts[facts.view !== 'hr' && task.isOverdue ? 'overdue' : task.assignment.state] += 1;
  return counts;
}

/** The departments of the active employees, so one without any assignment keeps its row. */
function departmentsOf(facts: DashboardFacts, tasks: readonly Task[]): Progress {
  const names = new Set([...facts.people.values()].filter((person) => person.status === 'active' && person.department?.trim()).map((person) => person.department));
  return [...names]
    .map((name) => ratio(name, tasks.filter((task) => facts.people.get(task.participant?.employeeId ?? '')?.department === name)))
    .sort((a, b) => b.total - a.total || a.key.localeCompare(b.key))
    .slice(0, DEPARTMENT_ROWS);
}

/** The share of each state among the plans of the team, for all time. */
function teamPlansOf(facts: DashboardFacts): Progress {
  const scope = { company: '', actorId: facts.actorId, isAdmin: false, team: facts.team };
  const plans = facts.plans.filter((plan) => accessOf(scope, plan) === 'staff' && isTeamMember(facts, plan.employeeId));
  return PLAN_ROWS.map(({ key, state, excluded }) => ({
    key,
    done: plans.filter((plan) => state.includes(plan.state) && (excluded === undefined || facts.excludedPlanIds.has(plan.planId) === excluded)).length,
    total: plans.length,
  }));
}

function ownProgressOf(tasks: readonly Task[], records: readonly Accomplishment[]): Progress {
  const mine = tasks.filter((task) => task.isMine);
  return [
    { key: 'goal_accomplishment', done: records.filter((record) => record.status === 'verified').length, total: records.length },
    ratio('self_assessment', mine.filter((task) => task.perspective === 'self')),
    ratio('behavioral_assessment', mine.filter((task) => evaluationTypeOf(task.participant, task.cycle) !== 'goals')),
  ];
}

export function countsOf(facts: DashboardFacts, period: DashboardQueryDto): Counts {
  const cycles = cyclesInPeriod(facts, period);
  const tasks = tasksOf(facts).filter((task) => cycles.has(task.cycle.cycleId));
  const records = recordsInScope(facts).filter((record) => cycles.has(record.cycleId));
  const isActive = (cycleId: string) => cycles.get(cycleId)?.state === 'active';
  const progress = () => {
    if (facts.view === 'hr') return departmentsOf(facts, tasks);
    return facts.view === 'manager' ? teamPlansOf(facts) : ownProgressOf(tasks, records);
  };

  return {
    metrics: metricsOf(
      facts,
      tasks.filter((task) => isActive(task.cycle.cycleId)),
      records.filter((record) => isActive(record.cycleId)),
    ),
    goalStatus: goalStatusOf(records),
    reviewStatus: reviewStatusOf(facts, tasksInScope(facts, tasks)),
    progress: progress(),
  };
}
