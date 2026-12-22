import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SessionService } from '@core/auth/session.service';

/**
 * وظيفتين في مكان واحد:
 * 1) بيحط الـBearer token على كل request خارج.
 * 2) لو السيرفر رد 401 (توكن منتهي أو مرفوض) بيقفل الجلسة ويرجّع اليوزر للّوجن.
 *
 * الشرط `token !== null` مقصود: 401 على /auth/login معناها كلمة مرور غلط،
 * مش جلسة منتهية، فمينفعش نعمل logout ونمسح حاجة.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const token = session.token();

  const request = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token !== null) {
        session.clear();
      }
      return throwError(() => error);
    }),
  );
};
