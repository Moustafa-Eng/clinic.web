import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Alert } from '@shared/ui/alert/alert';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { PatientCard } from '../../components/patient-card/patient-card';
import { Patient } from '../../models/patient.model';
import { PatientApiService } from '../../services/patient-api.service';

@Component({
  selector: 'app-patient-list-page',
  imports: [PageHeader, PatientCard, EmptyState, Alert, RouterLink],
  templateUrl: './patient-list.page.html',
  styleUrl: './patient-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientListPage {
  private readonly patientsApi = inject(PatientApiService);
  private readonly router = inject(Router);

  readonly patients = signal<Patient[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.patientsApi.list().subscribe({
      next: (patients) => {
        this.patients.set(patients);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('تعذر تحميل قائمة المرضى. جرّب تحديث الصفحة.');
        this.loading.set(false);
      },
    });
  }

  open(patient: Patient): void {
    void this.router.navigate(['/patients', patient.id]);
  }

  edit(patient: Patient): void {
    void this.router.navigate(['/patients', patient.id, 'edit']);
  }

  remove(patient: Patient): void {
    if (!confirm(`تأكيد حذف المريض "${patient.name}"؟ الحذف نهائي.`)) {
      return;
    }

    this.patientsApi.delete(patient.id).subscribe({
      next: () => this.patients.update((list) => list.filter((item) => item.id !== patient.id)),
      error: () => this.error.set('تعذر حذف المريض.'),
    });
  }
}
