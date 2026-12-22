import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** شريط رسالة. بيظهر بس لما يكون فيه كلام، عشان الصفحات متبقاش مليانة صناديق فاضية. */
@Component({
  selector: 'app-alert',
  templateUrl: './alert.html',
  styleUrl: './alert.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Alert {
  readonly message = input<string | null>(null);
  readonly variant = input<'error' | 'info'>('error');
}
