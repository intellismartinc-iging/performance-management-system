import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { roleCodeSchema, type DashboardDto, type DashboardQueryDto, type DashboardView } from '@pms/shared-types';
import { scopeOf, type FileScope } from '../../202-files/services/file-scope.js';
import { UserRole } from '../../auth/entities/user-role.entity.js';
import { User } from '../../auth/entities/user.entity.js';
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
import { PARTICIPANT_CYCLE_STATES } from '../../review-cycles/services/viewer.js';
import { workListsOf } from './dashboard-actions.js';
import { countsOf } from './dashboard-counts.js';
import { recordsInScope, touchesPeriod, type DashboardFacts } from './dashboard-facts.js';

type Rows = Pick<DashboardFacts, 'assignments' | 'participants' | 'records'>;
type Work = Rows & Pick<DashboardFacts, 'cycles' | 'perspectives' | 'stageDeadlines'>;
/** Who reads: the account, its view, and the employees a manager manages. */
type Reader = Pick<FileScope, 'company' | 'isAdmin' | 'actorId'> & { view: DashboardView; team: ReadonlySet<string> };

const NO_ROWS: Rows = { assignments: [], participants: new Map(), records: [] };
const NO_WORK: Work = { ...NO_ROWS, cycles: [], perspectives: new Map(), stageDeadlines: new Map() };
const PERSON_COLUMNS = { guid: true, firstName: true, lastName: true, employeeCode: true, department: true, status: true } as const;
const byParticipant = (rows: readonly CycleParticipant[]) => new Map(rows.map((row) => [row.participantId, row]));

/**
 * The dashboard of the signed-in account. The company, the person, the team, and the role come from
 * the account, never from the request, and every read is limited to that company.
 */
@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserRole) private readonly userRoles: Repository<UserRole>,
    @InjectRepository(Cycle) private readonly cycles: Repository<Cycle>,
    @InjectRepository(Assignment) private readonly assignments: Repository<Assignment>,
    @InjectRepository(CycleParticipant) private readonly participants: Repository<CycleParticipant>,
    @InjectRepository(CycleStage) private readonly stages: Repository<CycleStage>,
    @InjectRepository(Accomplishment) private readonly accomplishments: Repository<Accomplishment>,
    @InjectRepository(AccomplishmentActual) private readonly actuals: Repository<AccomplishmentActual>,
    @InjectRepository(ManagerAssignment) private readonly managers: Repository<ManagerAssignment>,
    @InjectRepository(EmployeeDomain) private readonly employees: Repository<EmployeeDomain>,
    @InjectRepository(PipPlan) private readonly plans: Repository<PipPlan>,
    @InjectRepository(PipSource) private readonly sources: Repository<PipSource>,
    private readonly companies: CompanyResolver,
  ) {}

  async get(userId: string, period: DashboardQueryDto): Promise<DashboardDto> {
    const facts = await this.factsOf(userId, period);
    return { view: facts.view, ...countsOf(facts, period), ...workListsOf(facts) };
  }

  /**
   * A fixed number of reads, limited to what the view shows: the running cycles, the finished ones of
   * the period, and for a manager or an employee only their own work and their team.
   */
  private async factsOf(userId: string, period: DashboardQueryDto): Promise<DashboardFacts> {
    const scope = await scopeOf({ users: this.users, employees: this.employees, managers: this.managers, companies: this.companies }, userId);
    const view = scope.isAdmin ? 'hr' : await this.viewOf(userId);
    const reader: Reader = { ...scope, view, team: view === 'manager' ? scope.team : new Set() };
    const work = await this.workOf(reader, period);
    const people = await this.peopleOf(reader, work);
    const facts: DashboardFacts = {
      ...work,
      view,
      actorId: reader.actorId,
      team: reader.team,
      people: new Map(people.flatMap((person) => (person.guid ? [[person.guid, person] as const] : []))),
      plans: [],
      excludedPlanIds: new Set(),
      sentValues: new Map(),
      now: new Date(),
    };
    return view === 'manager' ? { ...facts, ...(await this.teamEvidenceOf(scope.company, facts)) } : facts;
  }

  private async viewOf(userId: string): Promise<Exclude<DashboardView, 'hr'>> {
    const user = await this.users.findOne({ where: { id: userId } });
    const role = user && (await this.userRoles.findOne({ where: { id: user.userRoleId } }));
    return roleCodeSchema.safeParse(role?.code).data === 'MANAGER' ? 'manager' : 'employee';
  }

  /** HR also reads the drafts to finish. Anyone else reads running and finished cycles only. */
  private async workOf(reader: Reader, period: DashboardQueryDto): Promise<Work> {
    // Without an employee GUID nobody has work. Never fall back to the company list.
    if (!reader.isAdmin && !reader.actorId) return NO_WORK;
    const states: Cycle['state'][] = reader.isAdmin ? ['draft', ...PARTICIPANT_CYCLE_STATES] : [...PARTICIPANT_CYCLE_STATES];
    const cycles = await this.cycles.find({ where: { company: reader.company, state: In(states) } });
    if (cycles.length === 0) return NO_WORK;

    const stages = await this.stages.find({ where: { cycleId: In(cycles.map((cycle) => cycle.cycleId)) } });
    const stageDeadlines = new Map<string, (Date | null)[]>();
    for (const stage of stages) stageDeadlines.set(stage.cycleId, [...(stageDeadlines.get(stage.cycleId) ?? []), stage.deadline]);

    // Running work shows in the lists whatever the period. A finished cycle counts only inside it, so
    // the rows of past years are not read.
    const shown = cycles.filter((cycle) => cycle.state !== 'completed' || touchesPeriod(cycle, stageDeadlines.get(cycle.cycleId) ?? [], period));
    const launched = shown.filter((cycle) => cycle.state !== 'draft').map((cycle) => cycle.cycleId);
    let rows = NO_ROWS;
    if (launched.length > 0) rows = reader.view === 'hr' ? await this.companyRows(launched) : await this.ownRows(reader, launched);

    return { ...rows, cycles: shown, perspectives: new Map(stages.map((stage) => [stage.stageId, stage.perspective])), stageDeadlines };
  }

  /** HR counts the company, so it reads every row of the cycles shown. */
  private async companyRows(cycleIds: string[]): Promise<Rows> {
    const where = { cycleId: In(cycleIds) };
    const [assignments, participants, records] = await Promise.all([
      this.assignments.find({ where }),
      this.participants.find({ where }),
      this.accomplishments.find({ where }),
    ]);
    return { assignments, participants: byParticipant(participants), records };
  }

  /** The reviews the caller answers, and the reports of the team (a manager) or the own (an employee). */
  private async ownRows({ view, actorId, team }: Reader, cycleIds: string[]): Promise<Rows> {
    const inCycles = { cycleId: In(cycleIds) };
    const subjects = view === 'manager' ? [...team] : [actorId!];
    const [mine, subjectRows, records] = await Promise.all([
      this.assignments.find({ where: { ...inCycles, evaluatorId: actorId! } }),
      subjects.length ? this.participants.find({ where: { ...inCycles, employeeId: In(subjects) } }) : [],
      subjects.length ? this.accomplishments.find({ where: { ...inCycles, employeeId: In(subjects) } }) : [],
    ]);
    // A manager also counts the reviews about the team, whoever answers them.
    const about =
      view === 'manager' && subjectRows.length
        ? await this.assignments.find({ where: { ...inCycles, participantId: In(subjectRows.map((row) => row.participantId)) } })
        : [];

    // The people the caller reviews outside those subjects: the kind of each review comes from them.
    const known = byParticipant(subjectRows);
    const missing = [...new Set(mine.map((row) => row.participantId).filter((id) => !known.has(id)))];
    const others = missing.length ? await this.participants.find({ where: { participantId: In(missing) } }) : [];

    return {
      assignments: [...new Map([...mine, ...about].map((row) => [row.assignmentId, row])).values()],
      participants: byParticipant([...subjectRows, ...others]),
      records,
    };
  }

  /** HR needs every department. A manager needs the names an action may show. An employee sees none. */
  private async peopleOf({ view, company, actorId, team }: Reader, { assignments, participants }: Rows): Promise<EmployeeDomain[]> {
    if (view === 'hr') return this.employees.find({ where: { company }, select: PERSON_COLUMNS });
    if (view === 'employee') return [];
    const reviewed = assignments.filter((row) => row.evaluatorId === actorId).flatMap((row) => participants.get(row.participantId)?.employeeId ?? []);
    const guids = [...new Set([...team, ...reviewed])];
    return guids.length ? this.employees.find({ where: { company, guid: In(guids) }, select: PERSON_COLUMNS }) : [];
  }

  /** What only the manager view shows: the plans of the team, and how many values wait on each report. */
  private async teamEvidenceOf(company: string, facts: DashboardFacts): Promise<Pick<DashboardFacts, 'plans' | 'excludedPlanIds' | 'sentValues'>> {
    const plans = facts.team.size ? await this.plans.find({ where: { company, employeeId: In([...facts.team]) } }) : [];
    const waiting = recordsInScope(facts).filter((record) => record.status === 'submitted');
    const [sources, actuals] = await Promise.all([
      plans.length ? this.sources.find({ where: { planId: In(plans.map((plan) => plan.planId)) } }) : [],
      waiting.length ? this.actuals.find({ where: { accomplishmentId: In(waiting.map((record) => record.accomplishmentId)) } }) : [],
    ]);
    const sentValues = new Map<string, number>();
    for (const actual of actuals) {
      if (actual.actualValue !== null) sentValues.set(actual.accomplishmentId, (sentValues.get(actual.accomplishmentId) ?? 0) + 1);
    }
    return {
      plans,
      excludedPlanIds: new Set(sources.filter((source) => source.exclusionReason).map((source) => source.planId)),
      sentValues,
    };
  }
}
