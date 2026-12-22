import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '@core/auth/session.service';
import { Alert } from '@shared/ui/alert/alert';
import { AuthApiService } from '../../services/auth-api.service';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, Alert],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly authApi = inject(AuthApiService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  /** جاي من الـquery string (?returnUrl=...) عن طريق withComponentInputBinding. */
  readonly returnUrl = input<string>('/patients');

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.formBuilder.group({
    username: this.formBuilder.control('', [Validators.required]),
    password: this.formBuilder.control('', [Validators.required, Validators.minLength(6)]),
  });

  submit(): void {
    if (this.submitting()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set(null);

    this.authApi.login(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.session.start(response.token, response.fullName);
        this.submitting.set(false);
        void this.router.navigateByUrl(this.returnUrl());
      },
      error: (error: HttpErrorResponse) => {
        this.submitting.set(false);
        this.error.set(this.describeError(error));
      },
    });
  }

  private describeError(error: HttpErrorResponse): string {
    if (error.status === 401) {
      return 'اسم المستخدم أو كلمة المرور غير صحيحة.';
    }
    if (error.status === 0) {
      return 'تعذر الوصول للسيرفر. تأكد إن الـAPI شغال وإن الـCORS بيسمح بالـorigin بتاعك.';
    }
    return 'حصل خطأ غير متوقع، جرّب تاني.';
  }
}
