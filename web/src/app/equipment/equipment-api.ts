import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { Equipment, EquipmentStatus, NewEquipment, Reading } from './equipment.model';

@Injectable({ providedIn: 'root' })
export class EquipmentApi {
  private readonly http = inject(HttpClient);

  list(filter: { search: string; status: EquipmentStatus | '' }): Observable<Equipment[]> {
    let params = new HttpParams();
    if (filter.search) params = params.set('search', filter.search);
    if (filter.status) params = params.set('status', filter.status);
    return this.http.get<Equipment[]>('/api/equipment', { params });
  }

  create(body: NewEquipment): Observable<Equipment> {
    return this.http.post<Equipment>('/api/equipment', body);
  }

  setStatus(id: string, status: EquipmentStatus): Observable<Equipment> {
    return this.http.patch<Equipment>(`/api/equipment/${id}/status`, { status });
  }

  /**
   * Wraps the browser's EventSource in an Observable. The teardown closes the connection,
   * so unsubscribing (switchMap to another id, component destroyed) stops the stream.
   */
  readings(id: string): Observable<Reading> {
    return new Observable<Reading>((subscriber) => {
      const source = new EventSource(`/api/equipment/${id}/readings`);
      source.onmessage = (event: MessageEvent<string>) =>
        subscriber.next(JSON.parse(event.data) as Reading);
      source.onerror = () => subscriber.error(new Error('Readings stream disconnected'));
      return () => source.close();
    });
  }
}
