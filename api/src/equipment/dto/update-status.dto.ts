import { IsIn } from 'class-validator';
import { EQUIPMENT_STATUSES, type EquipmentStatus } from '../equipment.model.js';

export class UpdateStatusDto {
  @IsIn(EQUIPMENT_STATUSES)
  status!: EquipmentStatus;
}
