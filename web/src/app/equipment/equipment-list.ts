import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { EquipmentApi } from './equipment-api';
import { EQUIPMENT_STATUSES, type Equipment, type EquipmentStatus } from './equipment.model';

type ListState = { status: 'loading' } | { status: 'ok'; items: Equipment[] } | { status: 'error' };

@Component({
  selector: 'app-equipment-list',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="toolbar">
      <input type="search" placeholder="Search name or line…" [formControl]="search" aria-label="Search" />
      <select [value]="status()" (change)="status.set($any($event.target).value)" aria-label="Status">
        <option value="">All statuses</option>
        @for (s of statuses; track s) {
          <option [value]="s">{{ s }}</option>
        }
      </select>
      <a routerLink="/new" class="button">Add equipment</a>
    </header>

    @switch (state().status) {
      @case ('loading') { <p>Loading…</p> }
      @case ('error') { <p class="error">Could not load equipment. Is the API running?</p> }
      @default {
        <p class="muted">{{ items().length }} shown · {{ faultCount() }} in fault</p>
        <table>
          <thead><tr><th>Name</th><th>Line</th><th>Max °C</th><th>Status</th></tr></thead>
          <tbody>
            @for (item of items(); track item.id) {
              <tr>
                <td><a [routerLink]="['/equipment', item.id]">{{ item.name }}</a></td>
                <td>{{ item.line }}</td>
                <td>{{ item.maxTemperature }}</td>
                <td><span class="badge" [class]="item.status">{{ item.status }}</span></td>
              </tr>
            } @empty {
              <tr><td colspan="4">No equipment matches.</td></tr>
            }
          </tbody>
        </table>
      }
    }
  `,
})
export class EquipmentList {
  private readonly api = inject(EquipmentApi);

  protected readonly statuses = EQUIPMENT_STATUSES;
  protected readonly search = new FormControl('', { nonNullable: true });
  protected readonly status = signal<EquipmentStatus | ''>('');

  // RxJS where it shines: debounce the typing, cancel stale requests with switchMap.
  private readonly search$ = this.search.valueChanges.pipe(
    startWith(''),
    debounceTime(300),
    map((s) => s.trim()),
    distinctUntilChanged(),
  );

  protected readonly state = toSignal(
    combineLatest([this.search$, toObservable(this.status)]).pipe(
      switchMap(([search, status]) =>
        this.api.list({ search, status }).pipe(
          map((items): ListState => ({ status: 'ok', items })),
          catchError(() => of<ListState>({ status: 'error' })),
          startWith<ListState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as ListState },
  );

  // Signals where they shine: derived state, recomputed only when state() changes.
  protected readonly items = computed(() => {
    const s = this.state();
    return s.status === 'ok' ? s.items : [];
  });
  protected readonly faultCount = computed(
    () => this.items().filter((i) => i.status === 'fault').length,
  );
}
