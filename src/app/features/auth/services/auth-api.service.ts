import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { AuthResponse, DoctorProfile, LoginRequest } from '../models/auth.model';

/**
 * كل نداءات /auth في مكان واحد.
 * مفيش state هنا: الخدمة بتنفّذ النداء وبترجّع Observable، والـsession state
 * مكانه core/auth/session.service.ts عشان الـinterceptor والـguard يشوفوه.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, request);
  }

  me(): Observable<DoctorProfile> {
    return this.http.get<DoctorProfile>(`${this.baseUrl}/me`);
  }
}
