import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRole } from '../auth/entities/user-role.entity.js';
import { User } from '../auth/entities/user.entity.js';
import { EmployeeDomain } from '../employees/entities/employee-domain.entity.js';
import { KpiGoalsModule } from '../kpi-goals/kpi-goals.module.js';
import { PipPlan } from '../pip/entities/pip-plan.entity.js';
import { PipSource } from '../pip/entities/pip-source.entity.js';
import { AccomplishmentActual } from '../review-cycles/entities/accomplishment-actual.entity.js';
import { Accomplishment } from '../review-cycles/entities/accomplishment.entity.js';
import { Assignment } from '../review-cycles/entities/assignment.entity.js';
import { CycleParticipant } from '../review-cycles/entities/cycle-participant.entity.js';
import { CycleStage } from '../review-cycles/entities/cycle-stage.entity.js';
import { Cycle } from '../review-cycles/entities/cycle.entity.js';
import { ManagerAssignment } from '../review-cycles/entities/manager-assignment.entity.js';
import { DashboardsController } from './controllers/dashboards.controller.js';
import { DashboardService } from './services/dashboard.service.js';

/** The role dashboards (PRD section 13, Ui-001 and Ui-002). Read only. */
@Module({
  imports: [
    // CompanyResolver: the company and the actor come from the account, never from the request.
    KpiGoalsModule,
    // The entities of the other modules are read only here, and every query filters by company.
    TypeOrmModule.forFeature([
      User,
      UserRole,
      Cycle,
      Assignment,
      CycleParticipant,
      CycleStage,
      Accomplishment,
      AccomplishmentActual,
      ManagerAssignment,
      EmployeeDomain,
      PipPlan,
      PipSource,
    ]),
  ],
  controllers: [DashboardsController],
  providers: [DashboardService],
})
export class DashboardModule {}
