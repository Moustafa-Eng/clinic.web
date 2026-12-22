import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

/** الشكل اللي بنحفظه في الـlocalStorage: التوكن واسم الدكتور اللي راجع مع اللوجن. */
interface StoredSession {
  token: string;
  fullName: string;
}

const STORAGE_KEY = 'clinic.session';

/**
 * الحالة الوحيدة للجلسة في التطبيق كله: التوكن + اسم الدكتور.
 * الـinterceptor والـguard والـheader بيقروا منها، ومحدش غيرها بيكتب فيها.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  private readonly state = signal<StoredSession | null>(this.readFromStorage());

  readonly token = computed(() => this.state()?.token ?? null);
  readonly fullName = computed(() => this.state()?.fullName ?? '');
  readonly isAuthenticated = computed(() => this.state() !== null);

  start(token: string, fullName: string): void {
    this.write({ token, fullName });
  }

  /** بيستخدمها الـshell بعد ما /auth/me ترجع الاسم المحدّث من السيرفر. */
  updateFullName(fullName: string): void {
    const current = this.state();
    if (!current || current.fullName === fullName) {
      return;
    }
    this.write({ ...current, fullName });
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.state.set(null);
    void this.router.navigate(['/login']);
  }

  private write(next: StoredSession): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.state.set(next);
  }

  private readFromStorage(): StoredSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (typeof parsed.token !== 'string' || parsed.token.length === 0) {
        return null;
      }
      return {
        token: parsed.token,
        fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      };
    } catch {
      return null;
    }
  }
}
