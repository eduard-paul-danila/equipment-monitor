import { Routes } from '@angular/router';

// Each page is lazy-loaded: its code is a separate chunk, fetched on first navigation.
export const routes: Routes = [
  { path: '', loadComponent: () => import('./equipment/equipment-list').then((m) => m.EquipmentList) },
  { path: 'new', loadComponent: () => import('./equipment/equipment-form').then((m) => m.EquipmentForm) },
  {
    path: 'equipment/:id',
    loadComponent: () => import('./equipment/equipment-detail').then((m) => m.EquipmentDetail),
  },
  { path: '**', redirectTo: '' },
];
