import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Alert } from '@shared/ui/alert/alert';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { SavePatientRequest } from '../../models/patient.model';
import { PatientApiService } from '../../services/patient-api.service';

/**
 * صفحة واحدة للإنشاء والتعديل: وجود :id في الراوت هو اللي بيحدد الوضع.
 * كده مفيش نسختين من نفس الفورم يختلفوا عن بعض مع الوقت.
 */
@Component({
  selector: 'app-patient-form-page',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, Alert],
  templateUrl: './patient-form.page.html',
  styleUrl: './patient-form.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientFormPage implements OnInit {
  private readonly patientsApi = inject(PatientApiService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  /** موجود في /patients/:id/edit، ومش موجود في /patients/new. */
  readonly id = input<string>();

  readonly isEdit = computed(() => this.id() !== undefined);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.formBuilder.group({
    name: this.formBuilder.control('', [Validators.required, Validators.maxLength(150)]),
    age: this.formBuilder.control<number | null>(null, [Validators.min(0), Validators.max(130)]),
    address: this.formBuilder.control(''),
    complaint: this.formBuilder.control(''),
    diagnosis: this.formBuilder.control(''),
  });

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.loading.set(true);
    this.patientsApi.getById(Number(id)).subscribe({
      next: (patient) => {
        this.form.patchValue({
          name: patient.name,
          age: patient.age,
          address: patient.address ?? '',
          complaint: patient.complaint ?? '',
          diagnosis: patient.diagnosis ?? '',
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('تعذر تحميل بيانات المريض.');
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.saving()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const request = this.toRequest();
    this.saving.set(true);
    this.error.set(null);

    const id = this.id();
    if (id === undefined) {
      this.patientsApi.create(request).subscribe({
        next: (patient) => {
          this.saving.set(false);
          void this.router.navigate(['/patients', patient.id]);
        },
        error: () => {
          this.saving.set(false);
          this.error.set('تعذر حفظ المريض.');
        },
      });
      return;
    }

    this.patientsApi.update(Number(id), request).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/patients', Number(id)]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('تعذر تحديث بيانات المريض.');
      },
    });
  }

  /** الفورم بيرجّع نصوص فاضية، والـAPI بيفرّق بين null و''. بنوحّدها هنا. */
  private toRequest(): SavePatientRequest {
    const value = this.form.getRawValue();
    return {
      name: value.name.trim(),
      age: value.age === null ? null : Number(value.age),
      address: value.address.trim() || null,
      complaint: value.complaint.trim() || null,
      diagnosis: value.diagnosis.trim() || null,
    };
  }
}
