import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { CreatePrescriptionRequest, Prescription } from '../models/prescription.model';

/** كل نداءات /prescriptions، بما فيها صفحة الطباعة اللي بترجع HTML. */
@Injectable({ providedIn: 'root' })
export class PrescriptionApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/prescriptions`;

  create(request: CreatePrescriptionRequest): Observable<Prescription> {
    return this.http.post<Prescription>(this.baseUrl, request);
  }

  /**
   * GET /prescriptions/{id}/print بيرجّع text/html ومحتاج نفس الـBearer token،
   * فبنقراه بـHttpClient (اللي الـinterceptor بيحط عليه التوكن) كـtext،
   * وبنعرضه في تاب جديد. window.open على الـURL مباشرةً هيحصل 401
   * لأن المتصفح مش بيبعت هيدر Authorization مع التنقل.
   */
  printHtml(id: number): Observable<string> {
    return this.http.get(`${this.baseUrl}/${id}/print`, { responseType: 'text' });
  }
}
