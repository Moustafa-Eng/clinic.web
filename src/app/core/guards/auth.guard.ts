import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '@core/auth/session.service';

/** بيمنع أي حد من غير توكن من الدخول على صفحات العيادة. */
export const authGuard: CanActivateFn = (_route, state) => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (session.isAuthenticated()) {
    return true;
  }

  // بنحفظ الصفحة اللي كان رايحها عشان نرجّعه لها بعد اللوجن.
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** العكس: الدكتور المسجل دخول مش محتاج يشوف صفحة اللوجن تاني. */
export const guestGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  return session.isAuthenticated() ? router.createUrlTree(['/patients']) : true;
};
