import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PatientPrescription } from '../../models/prescription.model';

/** صف روشتة في جدول ملف المريض، وزرار الطباعة بيثير event للصفحة. */
@Component({
  selector: 'app-prescription-row',
  imports: [DatePipe],
  templateUrl: './prescription-row.html',
  styleUrl: './prescription-row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrescriptionRow {
  readonly prescription = input.required<PatientPrescription>();
  readonly printing = input<boolean>(false);

  readonly print = output<PatientPrescription>();
}
