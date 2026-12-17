import type { EvaluatorType, StageVisibility } from '@pms/shared-types';
import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'cycle_stage_visibility', schema: 'pms' })
export class CycleStageVisibility implements StageVisibility {
  @PrimaryColumn({ name: 'cycle_id', type: 'uuid' })
  cycleId: string;

  @PrimaryColumn({ type: 'text' })
  perspective: EvaluatorType;

  @Column({ name: 'employee_visible', type: 'boolean' })
  employeeVisible: boolean;

  @Column({ name: 'manager_visible', type: 'boolean' })
  managerVisible: boolean;
}
