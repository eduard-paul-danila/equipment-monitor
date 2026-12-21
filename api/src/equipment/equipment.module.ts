import { Module } from '@nestjs/common';
import { EquipmentController } from './equipment.controller.js';
import { EquipmentService } from './equipment.service.js';
import { ReadingsService } from './readings.service.js';

@Module({
  controllers: [EquipmentController],
  providers: [EquipmentService, ReadingsService],
})
export class EquipmentModule {}
