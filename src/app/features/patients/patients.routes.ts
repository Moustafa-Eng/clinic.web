import { Routes } from '@angular/router';

export const PATIENTS_ROUTES: Routes = [
  {
    path: '',
    title: 'المرضى',
    loadComponent: () => import('./pages/patient-list/patient-list.page').then((m) => m.PatientListPage),
  },
  {
    path: 'new',
    title: 'مريض جديد',
    loadComponent: () => import('./pages/patient-form/patient-form.page').then((m) => m.PatientFormPage),
  },
  {
    path: ':id',
    title: 'ملف المريض',
    loadComponent: () => import('./pages/patient-detail/patient-detail.page').then((m) => m.PatientDetailPage),
  },
  {
    path: ':id/edit',
    title: 'تعديل المريض',
    loadComponent: () => import('./pages/patient-form/patient-form.page').then((m) => m.PatientFormPage),
  },
];
