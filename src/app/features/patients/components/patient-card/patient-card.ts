import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Patient } from '../../models/patient.model';

/**
 * كارت مريض في القائمة. Presentational: بياخد بيانات وبيطلّع أحداث،
 * ومبيعرفش حاجة عن الراوتس ولا الـAPI — الصفحة اللي بتستخدمه هي اللي بتقرر.
 */
@Component({
  selector: 'app-patient-card',
  templateUrl: './patient-card.html',
  styleUrl: './patient-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientCard {
  readonly patient = input.required<Patient>();

  readonly open = output<Patient>();
  readonly edit = output<Patient>();
  readonly remove = output<Patient>();
}
