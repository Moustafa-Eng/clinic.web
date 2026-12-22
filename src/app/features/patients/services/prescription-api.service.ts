import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { CreatePrescriptionRequest, Prescription } from '../models/prescription.model';

@Injectable({ providedIn: 'root' })
export class PrescriptionApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/prescriptions`;

  create(request: CreatePrescriptionRequest): Observable<Prescription> {
    return this.http.post<Prescription>(this.baseUrl, request);
  }

  printHtml(id: number): Observable<string> {
    return this.http.get(`${this.baseUrl}/${id}/print`, { responseType: 'text' });
  }
}
