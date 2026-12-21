import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EquipmentApi } from './equipment-api';

@Component({
  selector: 'app-equipment-form',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/">← Cancel</a>
    <h2>Add equipment</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="form">
      <label>
        Name
        <input formControlName="name" />
        @if (form.controls.name.touched && form.controls.name.invalid) {
          <small class="error">Name is required (max 60 characters).</small>
        }
      </label>
      <label>
        Line
        <input formControlName="line" placeholder="L1" />
        @if (form.controls.line.touched && form.controls.line.invalid) {
          <small class="error">Line is required.</small>
        }
      </label>
      <label>
        Max temperature (°C)
        <input type="number" formControlName="maxTemperature" />
        @if (form.controls.maxTemperature.touched && form.controls.maxTemperature.invalid) {
          <small class="error">Between 20 and 150.</small>
        }
      </label>

      @for (message of serverErrors(); track message) {
        <p class="error">{{ message }}</p>
      }

      <button type="submit" [disabled]="form.invalid || saving()">Save</button>
    </form>
  `,
})
export class EquipmentForm {
  private readonly api = inject(EquipmentApi);
  private readonly router = inject(Router);

  // Typed reactive form: form.value is { name: string; line: string; maxTemperature: number }.
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
    line: ['', [Validators.required, Validators.maxLength(20)]],
    maxTemperature: [80, [Validators.required, Validators.min(20), Validators.max(150)]],
  });

  protected readonly saving = signal(false);
  protected readonly serverErrors = signal<string[]>([]);

  protected submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.serverErrors.set([]);
    this.api.create(this.form.getRawValue()).subscribe({
      next: (created) => void this.router.navigate(['/equipment', created.id]),
      error: (err: HttpErrorResponse) => {
        // The client checks are for UX; the server's ValidationPipe is the real gate.
        const message: unknown = err.error?.message;
        this.serverErrors.set(Array.isArray(message) ? message : [String(message ?? 'Save failed')]);
        this.saving.set(false);
      },
    });
  }
}
