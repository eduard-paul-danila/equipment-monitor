import { NotFoundException } from '@nestjs/common';
import { firstValueFrom, take, toArray } from 'rxjs';
import { EquipmentService } from './equipment.service.js';
import { ReadingsService } from './readings.service.js';

describe('EquipmentService', () => {
  let service: EquipmentService;

  beforeEach(() => {
    service = new EquipmentService();
  });

  it('filters by status and by search text', () => {
    const etcher = service.list({ search: 'etcher' })[0];
    service.setStatus(etcher.id, 'running');

    expect(service.list({ status: 'running' }).map((e) => e.name)).toEqual(['Wafer etcher E-01']);
    expect(service.list({ search: 'l2' })).toHaveLength(2);
  });

  it('normalizes new equipment and starts it idle', () => {
    const created = service.create({ name: '  Die sorter S-02 ', line: 'l4', maxTemperature: 50 });
    expect(created).toMatchObject({ name: 'Die sorter S-02', line: 'L4', status: 'idle' });
  });

  it('throws NotFound for an unknown id', () => {
    expect(() => service.get('00000000-0000-4000-8000-000000000000')).toThrow(NotFoundException);
  });
});

describe('ReadingsService', () => {
  it('emits readings and flags the ones over the limit', async () => {
    const equipment = new EquipmentService();
    const oven = equipment.list({ search: 'oven' })[0];
    equipment.setStatus(oven.id, 'fault');

    const readings = await firstValueFrom(
      new ReadingsService(equipment).stream(oven.id, 1).pipe(take(50), toArray()),
    );

    expect(readings).toHaveLength(50);
    for (const r of readings) {
      expect(r.overLimit).toBe(r.temperature > oven.maxTemperature);
    }
  });
});
