import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * ترويسة صفحة: عنوان + وصف + مكان للأزرار اللي الصفحة بتمررها.
 * Presentational خالص: مفيش HTTP، مفيش state، مفيش service.
 */
@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
