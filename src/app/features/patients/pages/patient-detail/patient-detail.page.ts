import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Alert } from '@shared/ui/alert/alert';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { PrescriptionRow } from '../../components/prescription-row/prescription-row';
import { PatientDetails } from '../../models/patient.model';
import { PatientPrescription } from '../../models/prescription.model';
import { PatientApiService } from '../../services/patient-api.service';
import { PrescriptionApiService } from '../../services/prescription-api.service';

@Component({
  selector: 'app-patient-detail-page',
  imports: [PageHeader, PrescriptionRow, EmptyState, Alert, ReactiveFormsModule, RouterLink],
  templateUrl: './patient-detail.page.html',
  styleUrl: './patient-detail.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailPage implements OnInit {
  private readonly patientsApi = inject(PatientApiService);
  private readonly prescriptionsApi = inject(PrescriptionApiService);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  /** راوت :id — بيتحول لـinput عن طريق withComponentInputBinding. */
  readonly id = input.required<string>();

  readonly patient = signal<PatientDetails | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly savingPrescription = signal(false);
  readonly printingId = signal<number | null>(null);

  readonly prescriptionForm = this.formBuilder.group({
    medication: this.formBuilder.control('', [Validators.required, Validators.maxLength(200)]),
    dose: this.formBuilder.control(''),
    notes: this.formBuilder.control(''),
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.patientsApi.getById(Number(this.id())).subscribe({
      next: (patient) => {
        this.patient.set(patient);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(
          error.status === 404 ? 'المريض غير موجود أو مش تابع لحسابك.' : 'تعذر تحميل ملف المريض.',
        );
        this.loading.set(false);
      },
    });
  }

  addPrescription(): void {
    if (this.savingPrescription()) {
      return;
    }

    if (this.prescriptionForm.invalid) {
      this.prescriptionForm.markAllAsTouched();
      return;
    }

    const value = this.prescriptionForm.getRawValue();
    this.savingPrescription.set(true);
    this.error.set(null);

    this.prescriptionsApi
      .create({
        patientId: Number(this.id()),
        medication: value.medication.trim(),
        dose: value.dose.trim() || null,
        notes: value.notes.trim() || null,
      })
      .subscribe({
        next: () => {
          this.savingPrescription.set(false);
          this.prescriptionForm.reset();
          this.load(); // بنعيد القراءة من السيرفر عشان الترتيب والتواريخ تيجي منه.
        },
        error: () => {
          this.savingPrescription.set(false);
          this.error.set('تعذر حفظ الروشتة.');
        },
      });
  }

  /**
   * الطباعة: بنفتح التاب الأول (في نفس لحظة الكليك عشان البلوكر ميمنعوش)،
   * بعدين بنجيب الـHTML بالتوكن وبنوجّه التاب على blob URL.
   * لو استنينا الرد وبعدين عملنا window.open، المتصفح بيعتبره popup وبيبلوكه.
   */
  print(prescription: PatientPrescription): void {
    if (this.printingId() !== null) {
      return;
    }

    const tab = window.open('', '_blank');
    if (!tab) {
      this.error.set('المتصفح منع فتح نافذة الطباعة. اسمح بالنوافذ المنبثقة وجرّب تاني.');
      return;
    }

    this.printingId.set(prescription.id);
    this.error.set(null);

    this.prescriptionsApi.printHtml(prescription.id).subscribe({
      next: (html) => {
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        tab.location.href = url;
        this.printingId.set(null);
        // بنسترجع الـURL بعد ما التاب ياخده؛ لو استرجعناه فوراً الطباعة بتفشل.
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => {
        tab.close();
        this.printingId.set(null);
        this.error.set('تعذر تجهيز الروشتة للطباعة.');
      },
    });
  }
}
