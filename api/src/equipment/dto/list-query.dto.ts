import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EQUIPMENT_STATUSES, type EquipmentStatus } from '../equipment.model.js';

export class ListQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  search?: string;

  @IsOptional()
  @IsIn(EQUIPMENT_STATUSES)
  status?: EquipmentStatus;
}
