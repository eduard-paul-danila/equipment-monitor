// Mirrors api/src/equipment/equipment.model.ts. In a monorepo (Nx) this would be one shared library.
export const EQUIPMENT_STATUSES = ['running', 'idle', 'fault'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export interface Equipment {
  id: string;
  name: string;
  line: string;
  maxTemperature: number;
  status: EquipmentStatus;
  updatedAt: string;
}

export interface Reading {
  equipmentId: string;
  temperature: number;
  at: string;
  overLimit: boolean;
}

export interface NewEquipment {
  name: string;
  line: string;
  maxTemperature: number;
}
