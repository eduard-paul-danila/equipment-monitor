import { Module } from '@nestjs/common';
import { EquipmentModule } from './equipment/equipment.module.js';

@Module({
  imports: [EquipmentModule],
})
export class AppModule {}
