import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import type { ListQueryDto } from './dto/list-query.dto.js';
import type { Equipment, EquipmentStatus } from './equipment.model.js';

/** The demo is public, so added items are capped and expire; the seeded ones stay. */
export const MAX_ADDED = 30;
export const ADDED_TTL_MS = 60 * 60 * 1000;

/**
 * In-memory store. In a real service this would wrap a TypeORM repository;
 * the controller would not change, which is why the store sits behind a service.
 */
@Injectable()
export class EquipmentService {
  private readonly items = new Map<string, Equipment>();
  /** Id -> creation time of the items added after the seed, oldest first. */
  private readonly added = new Map<string, number>();

  constructor() {
    const seed: CreateEquipmentDto[] = [
      { name: 'Wafer etcher E-01', line: 'L1', maxTemperature: 85 },
      { name: 'Wire bonder B-07', line: 'L2', maxTemperature: 70 },
      { name: 'Test handler T-12', line: 'L2', maxTemperature: 60 },
      { name: 'Reflow oven R-03', line: 'L3', maxTemperature: 120 },
    ];
    for (const dto of seed) this.insert(dto);
  }

  list(query: ListQueryDto = {}): Equipment[] {
    this.removeExpired();
    const search = query.search?.trim().toLowerCase();
    return [...this.items.values()]
      .filter((e) => !query.status || e.status === query.status)
      .filter((e) => !search || `${e.name} ${e.line}`.toLowerCase().includes(search))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  get(id: string): Equipment {
    const item = this.items.get(id);
    if (!item) throw new NotFoundException(`Equipment ${id} not found`);
    return item;
  }

  create(dto: CreateEquipmentDto): Equipment {
    this.removeExpired();
    if (this.added.size >= MAX_ADDED) this.remove([...this.added.keys()][0]);
    const item = this.insert(dto);
    this.added.set(item.id, Date.now());
    return item;
  }

  private removeExpired(): void {
    const limit = Date.now() - ADDED_TTL_MS;
    for (const [id, createdAt] of this.added) if (createdAt <= limit) this.remove(id);
  }

  private remove(id: string): void {
    this.added.delete(id);
    this.items.delete(id);
  }

  private insert(dto: CreateEquipmentDto): Equipment {
    const item: Equipment = {
      id: randomUUID(),
      name: dto.name.trim(),
      line: dto.line.trim().toUpperCase(),
      maxTemperature: dto.maxTemperature,
      status: 'idle',
      updatedAt: new Date().toISOString(),
    };
    this.items.set(item.id, item);
    return item;
  }

  setStatus(id: string, status: EquipmentStatus): Equipment {
    const updated = { ...this.get(id), status, updatedAt: new Date().toISOString() };
    this.items.set(id, updated);
    return updated;
  }
}
