import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** الحالة الفاضية: مفيش بيانات، مفيش error، بس رسالة بتقول لليوزر يعمل إيه. */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly message = input.required<string>();
  readonly hint = input<string>('');
}
