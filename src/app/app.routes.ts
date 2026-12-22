import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

/**
 * Top-level routing: two lazy boundaries.
 * - /login        → features/auth (no shell, no token)
 * - everything else → layout/shell (guarded) → features/patients
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'patients' },
  {
    path: 'login',
    loadChildren: () => import('@features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: 'patients',
        loadChildren: () =>
          import('@features/patients/patients.routes').then((m) => m.PATIENTS_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: 'patients' },
];
