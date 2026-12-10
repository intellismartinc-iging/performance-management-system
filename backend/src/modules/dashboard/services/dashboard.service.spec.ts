import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { dashboardDtoSchema, type DashboardDto } from '@pms/shared-types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from '../../auth/entities/user.entity.js';
import { UserRole } from '../../auth/entities/user-role.entity.js';
import { EmployeeDomain } from '../../employees/entities/employee-domain.entity.js';
import { CompanyResolver } from '../../kpi-goals/services/company-resolver.service.js';
import { PipPlan } from '../../pip/entities/pip-plan.entity.js';
import { PipSource } from '../../pip/entities/pip-source.entity.js';
import { AccomplishmentActual } from '../../review-cycles/entities/accomplishment-actual.entity.js';
import { Accomplishment } from '../../review-cycles/entities/accomplishment.entity.js';
import { Assignment } from '../../review-cycles/entities/assignment.entity.js';
import { CycleParticipant } from '../../review-cycles/entities/cycle-participant.entity.js';
import { CycleStage } from '../../review-cycles/entities/cycle-stage.entity.js';
import { Cycle } from '../../review-cycles/entities/cycle.entity.js';
import { ManagerAssignment } from '../../review-cycles/entities/manager-assignment.entity.js';
import { table, type Row } from '../../review-cycles/testing/memory-table-spec.js';
import { DashboardService } from './dashboard.service.js';

const guid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const [HR, BOSS, EVE, FAY, OUTSIDER] = [guid(1), guid(2), guid(3), guid(4), guid(5)];
const [QUARTER, OLD, DRAFT, DROPPED, FOREIGN] = [guid(101), guid(102), guid(103), guid(104), guid(105)];
const at = (day: string) => new Date(`${day}T04:00:00Z`);

const person = (id: string, firstName: string, department: string, extra: object = {}) => ({
  guid: id, firstName, lastName: 'Cruz', employeeCode: `EMP-${firstName}`, company: 'Acme', department, status: 'active', ...extra,
});
const cycle = (cycleId: string, state: string, name: string, extra: object = {}) => ({
  cycleId, company: 'Acme', name, state, activationDate: null, goalsWeight: 0.5, behavioralWeight: 0.5,
  evaluationStart: '2026-07-01', evaluationEnd: '2026-09-30',
  verificationDeadline: at('2026-12-20'), accomplishmentDeadline: at('2026-12-15'), ...extra,
});
const participant = (participantId: string, cycleId: string, employeeId: string) => ({
  participantId, cycleId, employeeId, kpiVersionId: 'kpi-1', behavioralVersionId: 'beh-1',
});
const work = (n: number, cycleId: string, participantId: string, stageId: string, evaluatorId: string, state: string, deadline: string) => ({
  assignmentId: guid(200 + n), cycleId, participantId, stageId, evaluatorId, state, deadline: at(deadline),
});
const report = (n: number, cycleId: string, employeeId: string, status: string) => ({ accomplishmentId: guid(300 + n), cycleId, employeeId, status });
const plan = (n: number, employeeId: string, state: string, company = 'Acme') => ({ planId: guid(400 + n), employeeId, state, company });

function rows(): [unknown, { key: string; rows: Row[] }][] {
  return [
    [Cycle, { key: 'cycleId', rows: [
      cycle(QUARTER, 'active', 'Q4 Review'),
      cycle(OLD, 'completed', 'Q1 Review', { evaluationStart: '2026-01-01', evaluationEnd: '2026-03-31', verificationDeadline: at('2026-04-20'), accomplishmentDeadline: at('2026-04-10') }),
      cycle(DRAFT, 'draft', 'Next Review', { activationDate: '2027-01-04' }),
      cycle(DROPPED, 'cancelled', 'Dropped Review'),
      cycle(FOREIGN, 'active', 'Foreign Review', { company: 'Other' }),
    ] }],
    [CycleParticipant, { key: 'participantId', rows: [
      participant('p-eve', QUARTER, EVE), participant('p-fay', QUARTER, FAY), participant('p-eve-old', OLD, EVE),
      participant('p-dropped', DROPPED, EVE), participant('p-out', FOREIGN, OUTSIDER),
    ] }],
    [CycleStage, { key: 'stageId', rows: [
      { stageId: 'self', cycleId: QUARTER, perspective: 'self', deadline: at('2026-12-12') }, { stageId: 'boss', cycleId: QUARTER, perspective: 'manager', deadline: at('2026-12-18') },
      { stageId: 'hr', cycleId: QUARTER, perspective: 'hr', deadline: at('2026-12-30') }, { stageId: 'self-old', cycleId: OLD, perspective: 'self', deadline: at('2026-04-10') },
      { stageId: 'self-dropped', cycleId: DROPPED, perspective: 'self' }, { stageId: 'self-out', cycleId: FOREIGN, perspective: 'self' },
    ] }],
    [Assignment, { key: 'assignmentId', rows: [
      work(1, QUARTER, 'p-eve', 'self', EVE, 'in_progress', '2026-12-12'),
      work(2, QUARTER, 'p-eve', 'boss', BOSS, 'not_started', '2026-12-18'),
      work(3, QUARTER, 'p-eve', 'hr', HR, 'locked', '2026-12-30'),
      work(4, QUARTER, 'p-fay', 'self', FAY, 'submitted', '2026-12-01'),
      work(5, QUARTER, 'p-fay', 'boss', BOSS, 'in_progress', '2026-12-01'),
      work(6, OLD, 'p-eve-old', 'self-old', EVE, 'completed', '2026-04-10'),
      work(7, DROPPED, 'p-dropped', 'self-dropped', EVE, 'in_progress', '2026-12-11'),
      work(8, FOREIGN, 'p-out', 'self-out', OUTSIDER, 'in_progress', '2026-12-11'),
    ] }],
    [Accomplishment, { key: 'accomplishmentId', rows: [
      report(1, QUARTER, EVE, 'draft'), report(2, QUARTER, FAY, 'submitted'), report(3, OLD, EVE, 'verified'),
      report(4, DROPPED, EVE, 'draft'), report(5, FOREIGN, OUTSIDER, 'draft'),
    ] }],
    [AccomplishmentActual, { key: 'actualId', rows: [
      { actualId: '1', accomplishmentId: guid(302), actualValue: 4 }, { actualId: '2', accomplishmentId: guid(302), actualValue: 0 },
      { actualId: '3', accomplishmentId: guid(302), actualValue: null },
    ] }],
    [EmployeeDomain, { key: 'guid', rows: [
      person(HR, 'Hana', 'Human Resources'), person(BOSS, 'Ben', 'Engineering'), person(EVE, 'Eve', 'Engineering'),
      person(FAY, 'Fay', 'Design'), person(OUTSIDER, 'Olga', 'Elsewhere', { company: 'Other' }),
    ] }],
    [ManagerAssignment, { key: 'assignmentId', rows: [EVE, FAY].map((employeeId) => ({
      employeeId, managerId: BOSS, company: 'Acme', status: 'applied', effectiveDate: '2026-01-01',
    })) }],
    [PipPlan, { key: 'planId', rows: [
      plan(1, EVE, 'active'), plan(2, FAY, 'completed'), plan(3, HR, 'active'), plan(4, BOSS, 'active'), plan(5, OUTSIDER, 'active', 'Other'),
    ] }],
    [PipSource, { key: 'sourceId', rows: [{ sourceId: 's-1', planId: guid(402), exclusionReason: 'Covered elsewhere' }] }],
  ];
}

/** Account ids of the test: the role code and the employee of each. */
const ACCOUNTS: Record<string, { userRoleId: string; actorId: string | null }> = {
  hr: { userRoleId: '1', actorId: HR },
  boss: { userRoleId: '2', actorId: BOSS },
  eve: { userRoleId: '3', actorId: EVE },
  nobody: { userRoleId: '3', actorId: null },
};
const ROLE_CODES: Record<string, string> = { '1': 'ADMIN', '2': 'MANAGER', '3': 'USER' };

/** The memory tables of the last service, so a test can see what was read. */
let reads = new Map<unknown, ReturnType<typeof table>>();
const loaded = async (entity: unknown) => (await Promise.all(reads.get(entity)!.find.mock.results.map((result) => result.value as Promise<Row[]>))).flat();

async function serviceOf(tables = rows()) {
  reads = new Map(tables.map(([entity, value]) => [entity, table(value.key, value.rows)]));
  const moduleRef = await Test.createTestingModule({
    providers: [
      DashboardService,
      ...[...reads].map(([entity, value]) => ({ provide: getRepositoryToken(entity as never), useValue: value })),
      { provide: getRepositoryToken(User), useValue: { findOne: vi.fn(async (query: { where: { id: string } }) => ({ userRoleId: ACCOUNTS[query.where.id].userRoleId })) } },
      { provide: getRepositoryToken(UserRole), useValue: { findOne: vi.fn(async (query: { where: { id: string } }) => ({ code: ROLE_CODES[query.where.id] })) } },
      { provide: CompanyResolver, useValue: { resolveAccount: vi.fn(async (userId: string) => ({ company: 'Acme', actorId: ACCOUNTS[userId].actorId })) } },
    ],
  }).compile();
  return moduleRef.get(DashboardService);
}

const QUARTER_FOUR = { from: '2026-10-01', to: '2026-12-31' };
const valuesOf = (dashboard: DashboardDto) => Object.fromEntries(dashboard.metrics.map((metric) => [metric.key, metric.value]));

describe('DashboardService', () => {
  let service: DashboardService;
  const read = async (userId: string, period = QUARTER_FOUR) => dashboardDtoSchema.parse(await service.get(userId, period));

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(at('2026-12-10'));
    service = await serviceOf();
  });
  afterEach(() => vi.useRealTimers());

  describe('for HR', () => {
    it('counts the assessments of the active cycles of the company', async () => {
      const dashboard = await read('hr');

      expect(dashboard.view).toBe('hr');
      expect(valuesOf(dashboard)).toEqual({ active_assessments: 5, pending_assessments: 3, overdue_assessments: 1, completed_assessments: 1 });
    });

    it('draws goals and reviews by their stored state, with no overdue slice', async () => {
      const dashboard = await read('hr');

      expect(dashboard.goalStatus).toEqual({ draft: 1, submitted: 1, returned: 0, verified: 0 });
      expect(dashboard.reviewStatus).toEqual({ not_started: 1, in_progress: 2, submitted: 1, completed: 0, locked: 1, overdue: 0 });
    });

    it('lists the departments of the company, also one with no assignments', async () => {
      expect((await read('hr')).progress).toEqual([
        { key: 'Engineering', done: 0, total: 3 },
        { key: 'Design', done: 1, total: 2 },
        { key: 'Human Resources', done: 0, total: 0 },
      ]);
    });

    it('offers the own HR assessment and the draft cycle, and the deadline of the first', async () => {
      const dashboard = await read('hr');

      expect(dashboard.nextActions.map((action) => [action.kind, action.targetId, action.isOpen])).toEqual([
        ['hr_assessment', guid(203), false],
        ['cycle_setup', DRAFT, true],
      ]);
      expect(dashboard.deadlines).toEqual([{ kind: 'hr_assessment', cycleName: 'Q4 Review', dueDate: at('2026-12-30').toISOString() }]);
    });
  });

  describe('for a manager', () => {
    it('counts own assessments and the reports of the team', async () => {
      const dashboard = await read('boss');

      expect(dashboard.view).toBe('manager');
      expect(valuesOf(dashboard)).toEqual({ assigned_assessments: 2, pending_assessments: 1, awaiting_verification: 1, overdue_work: 1 });
    });

    it('shows the team, with overdue work in a slice of its own', async () => {
      const dashboard = await read('boss');

      expect(dashboard.goalStatus).toEqual({ draft: 1, submitted: 1, returned: 0, verified: 0 });
      expect(dashboard.reviewStatus).toEqual({ not_started: 1, in_progress: 1, submitted: 1, completed: 0, locked: 1, overdue: 1 });
    });

    it('shares out the plans of the team only, never the own plan, with exclusions apart', async () => {
      expect((await read('boss')).progress).toEqual([
        { key: 'awaiting_planning', done: 0, total: 2 },
        { key: 'active', done: 1, total: 2 },
        { key: 'completed', done: 0, total: 2 },
        { key: 'completed_with_exclusions', done: 1, total: 2 },
        { key: 'not_met', done: 0, total: 2 },
        { key: 'cancelled', done: 0, total: 2 },
      ]);
    });

    it('orders the actions by due date, and names the person with the values that were sent', async () => {
      const dashboard = await read('boss');

      expect(dashboard.nextActions.map((action) => [action.kind, action.targetId])).toEqual([
        ['manager_assessment', guid(205)],
        ['manager_assessment', guid(202)],
        ['verify_goals', guid(302)],
      ]);
      expect(dashboard.nextActions[2]).toMatchObject({ subjectName: 'Fay Cruz', subjectCode: 'EMP-Fay', goalCount: 2, isOpen: true });
      expect(dashboard.deadlines.map((deadline) => [deadline.kind, deadline.dueDate])).toEqual([
        ['manager_assessment', at('2026-12-18').toISOString()],
        ['goal_verification', at('2026-12-20').toISOString()],
      ]);
    });
  });

  describe('for an employee', () => {
    it('counts only own work, and a goal is one report', async () => {
      const dashboard = await read('eve');

      expect(dashboard.view).toBe('employee');
      expect(valuesOf(dashboard)).toEqual({ assigned_goals: 1, pending_goals: 1, pending_assessments: 1, overdue_assessments: 0 });
      expect(dashboard.goalStatus).toEqual({ draft: 1, submitted: 0, returned: 0, verified: 0 });
      expect(dashboard.reviewStatus).toEqual({ not_started: 0, in_progress: 1, submitted: 0, completed: 0, locked: 0, overdue: 0 });
      expect(dashboard.progress).toEqual([
        { key: 'goal_accomplishment', done: 0, total: 1 },
        { key: 'self_assessment', done: 0, total: 1 },
        { key: 'behavioral_assessment', done: 0, total: 1 },
      ]);
    });

    it('lists the own work by due date and names nobody', async () => {
      const dashboard = await read('eve');

      expect(dashboard.nextActions.map((action) => [action.kind, action.targetId, action.isOpen])).toEqual([
        ['self_assessment', guid(201), true],
        ['goal_report', guid(301), true],
      ]);
      expect(dashboard.nextActions.every((action) => action.subjectName === null && action.subjectCode === null)).toBe(true);
      expect(dashboard.deadlines.map((deadline) => deadline.kind)).toEqual(['self_assessment', 'goal_report']);
      expect(JSON.stringify(dashboard)).not.toMatch(/Fay|Ben|Hana|Olga|Dropped|Foreign/);
    });

    it('gives an account with no employee record zeros, never the work of the company', async () => {
      const dashboard = await read('nobody');

      expect(dashboard.metrics.map((metric) => metric.value)).toEqual([0, 0, 0, 0]);
      expect(Object.values(dashboard.goalStatus)).toEqual([0, 0, 0, 0]);
      expect(dashboard.nextActions).toEqual([]);
      expect(dashboard.deadlines).toEqual([]);
    });
  });

  describe('the period', () => {
    it('takes a cycle whose window touches the first or the last day', async () => {
      // The window of the quarter runs from 1 July to its latest deadline, 30 December in Manila.
      expect(valuesOf(await read('hr', { from: '2026-12-30', to: '2026-12-30' })).active_assessments).toBe(5);
      expect(valuesOf(await read('hr', { from: '2026-06-01', to: '2026-07-01' })).active_assessments).toBe(5);
      expect(valuesOf(await read('hr', { from: '2026-12-31', to: '2027-03-31' })).active_assessments).toBe(0);
    });

    it('adds a finished cycle to the charts but not to the cards of active work', async () => {
      const dashboard = await read('hr', { from: '2026-01-01', to: '2026-12-31' });

      expect(valuesOf(dashboard).active_assessments).toBe(5);
      expect(dashboard.reviewStatus.completed).toBe(1);
      expect(dashboard.goalStatus.verified).toBe(1);
    });

    it('does not filter the work lists', async () => {
      const dashboard = await read('eve', { from: '2025-01-01', to: '2025-12-31' });

      expect(valuesOf(dashboard).assigned_goals).toBe(0);
      expect(dashboard.nextActions).toHaveLength(2);
    });
  });

  describe('what is read', () => {
    it('never loads the rows of a finished cycle that the period leaves out', async () => {
      await read('hr');

      for (const entity of [Assignment, CycleParticipant, Accomplishment]) {
        const rows = await loaded(entity);
        expect(rows.length).toBeGreaterThan(0);
        expect(rows.map((row) => row.cycleId)).not.toContain(OLD);
      }
    });

    it('loads for an employee only the own work, and nobody else of the company', async () => {
      await read('eve');

      expect((await loaded(Assignment)).map((row) => row.evaluatorId)).toEqual([EVE]);
      expect((await loaded(Accomplishment)).map((row) => row.employeeId)).toEqual([EVE]);
      expect((await loaded(CycleParticipant)).map((row) => row.employeeId)).toEqual([EVE]);
      expect(reads.get(EmployeeDomain)!.find.mock.calls.every(([query]) => query?.where?.guid !== undefined)).toBe(true);
    });

    it('loads for a manager the reports and plans of the team, not those of the company', async () => {
      await read('boss');

      expect(new Set((await loaded(Accomplishment)).map((row) => row.employeeId))).toEqual(new Set([EVE, FAY]));
      expect(new Set((await loaded(PipPlan)).map((row) => row.employeeId))).toEqual(new Set([EVE, FAY]));
      expect(reads.get(EmployeeDomain)!.find.mock.calls.every(([query]) => query?.where?.guid !== undefined)).toBe(true);
    });
  });
});
