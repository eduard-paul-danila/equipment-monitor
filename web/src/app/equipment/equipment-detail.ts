import { httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, of, scan, startWith, switchMap } from 'rxjs';
import { EquipmentApi } from './equipment-api';
import { EQUIPMENT_STATUSES, type Equipment, type EquipmentStatus, type Reading } from './equipment.model';

const WINDOW = 20;

@Component({
  selector: 'app-equipment-detail',
  imports: [RouterLink, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/">← All equipment</a>

    @if (equipment.error()) {
      <p class="error">Equipment not found.</p>
    } @else if (equipment.hasValue()) {
      @let item = equipment.value();
      <h2>{{ item.name }} <span class="badge" [class]="item.status">{{ item.status }}</span></h2>
      <p class="muted">Line {{ item.line }} · limit {{ item.maxTemperature }} °C</p>

      <div class="toolbar">
        @for (s of statuses; track s) {
          <button type="button" [disabled]="s === item.status || saving()" (click)="setStatus(s)">
            Set {{ s }}
          </button>
        }
      </div>

      <section class="stats">
        <div><strong>{{ latest()?.temperature ?? '—' }}</strong> °C now</div>
        <div><strong>{{ (average() | number: '1.1-1') ?? '—' }}</strong> °C avg (last {{ readings().length }})</div>
        <div><strong>{{ overLimitCount() }}</strong> over limit</div>
      </section>

      @if (streamError()) {
        <p class="error">Live readings disconnected.</p>
      } @else if (latest()?.overLimit) {
        <p class="alert" role="alert">Temperature above the {{ item.maxTemperature }} °C limit!</p>
      }

      <ol class="readings">
        @for (r of readings(); track r.at) {
          <li [class.over]="r.overLimit" [style.height.%]="(r.temperature / item.maxTemperature) * 70"
              [title]="r.temperature + ' °C'"></li>
        }
      </ol>
    } @else {
      <p>Loading…</p>
    }
  `,
})
export class EquipmentDetail {
  private readonly api = inject(EquipmentApi);

  /** Bound from the :id route param (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly statuses = EQUIPMENT_STATUSES;
  protected readonly saving = signal(false);

  // httpResource: a signal-based GET that refetches whenever id() changes.
  protected readonly equipment = httpResource<Equipment>(() => `/api/equipment/${this.id()}`);

  // Live stream: switchMap closes the old EventSource when the id changes,
  // and toSignal unsubscribes when the component is destroyed. No manual cleanup.
  private readonly stream = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.api.readings(id).pipe(
          scan((acc: Reading[], r) => [...acc, r].slice(-WINDOW), []),
          catchError(() => of(null)),
          startWith([] as Reading[]),
        ),
      ),
    ),
    { initialValue: [] as Reading[] },
  );

  protected readonly streamError = computed(() => this.stream() === null);
  protected readonly readings = computed(() => this.stream() ?? []);
  protected readonly latest = computed(() => this.readings().at(-1));
  protected readonly average = computed(() => {
    const r = this.readings();
    return r.length ? r.reduce((sum, x) => sum + x.temperature, 0) / r.length : null;
  });
  protected readonly overLimitCount = computed(
    () => this.readings().filter((r) => r.overLimit).length,
  );

  protected setStatus(status: EquipmentStatus): void {
    this.saving.set(true);
    this.api.setStatus(this.id(), status).subscribe({
      next: () => this.equipment.reload(),
      complete: () => this.saving.set(false),
      error: () => this.saving.set(false),
    });
  }
}
