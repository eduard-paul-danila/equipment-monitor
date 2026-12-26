import { NotFoundException } from '@nestjs/common';
import { firstValueFrom, take, toArray } from 'rxjs';
import { ADDED_TTL_MS, EquipmentService, MAX_ADDED } from './equipment.service.js';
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

  it('drops the oldest added item at the cap and keeps the seeded ones', () => {
    const add = (n: number) => service.create({ name: `Extra ${n}`, line: 'l9', maxTemperature: 50 });
    const first = add(0);
    for (let n = 1; n <= MAX_ADDED; n++) add(n);

    expect(service.list()).toHaveLength(4 + MAX_ADDED);
    expect(() => service.get(first.id)).toThrow(NotFoundException);
  });

  it('expires added items', () => {
    vi.useFakeTimers();
    try {
      service.create({ name: 'Extra', line: 'l9', maxTemperature: 50 });
      expect(service.list()).toHaveLength(5);
      vi.advanceTimersByTime(ADDED_TTL_MS);
      expect(service.list()).toHaveLength(4);
    } finally {
      vi.useRealTimers();
    }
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
