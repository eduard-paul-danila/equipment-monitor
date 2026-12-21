import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { apiKeyInterceptor } from '../core/api-key.interceptor';
import { EquipmentForm } from './equipment-form';

describe('EquipmentForm', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EquipmentForm],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([apiKeyInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function render() {
    const fixture = TestBed.createComponent(EquipmentForm);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (name: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`[formControlName=${name}]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const submitButton = () => el.querySelector<HTMLButtonElement>('button[type=submit]')!;
    return { fixture, el, type, submitButton };
  }

  it('keeps Save disabled until the form is valid', async () => {
    const { type, submitButton } = await render();
    expect(submitButton().disabled).toBe(true);

    await type('name', 'Die sorter S-02');
    await type('line', 'L4');
    expect(submitButton().disabled).toBe(false);

    await type('maxTemperature', '500');
    expect(submitButton().disabled).toBe(true);
  });

  it('posts the typed value with the API key and navigates to the new item', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { type, submitButton } = await render();
    await type('name', 'Die sorter S-02');
    await type('line', 'L4');
    submitButton().click();

    const req = http.expectOne('/api/equipment');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('x-api-key')).toBe('dev-key');
    expect(req.request.body).toEqual({ name: 'Die sorter S-02', line: 'L4', maxTemperature: 80 });
    req.flush({ id: 'abc' });

    expect(navigate).toHaveBeenCalledWith(['/equipment', 'abc']);
  });

  it('shows the validation messages returned by the server', async () => {
    const { fixture, el, type, submitButton } = await render();
    await type('name', 'X');
    await type('line', 'L1');
    submitButton().click();

    http
      .expectOne('/api/equipment')
      .flush({ message: ['name is too short'] }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();

    expect(el.textContent).toContain('name is too short');
    expect(submitButton().disabled).toBe(false);
  });
});
