import { Injectable } from '@nestjs/common';
import { interval, map, type Observable } from 'rxjs';
import { EquipmentService } from './equipment.service.js';
import type { Reading } from './equipment.model.js';

/** Simulates a sensor. A real one would consume MQTT/Kafka and fan out through a Subject. */
@Injectable()
export class ReadingsService {
  constructor(private readonly equipment: EquipmentService) {}

  stream(equipmentId: string, periodMs = 1000): Observable<Reading> {
    const { maxTemperature } = this.equipment.get(equipmentId); // 404 before the stream opens
    return interval(periodMs).pipe(
      map(() => {
        const { status } = this.equipment.get(equipmentId);
        const base = status === 'running' ? maxTemperature * 0.85 : 25;
        const spread = status === 'fault' ? maxTemperature * 0.5 : 6;
        const temperature = Math.round((base + (Math.random() - 0.5) * spread) * 10) / 10;
        return {
          equipmentId,
          temperature,
          at: new Date().toISOString(),
          overLimit: temperature > maxTemperature,
        };
      }),
    );
  }
}
