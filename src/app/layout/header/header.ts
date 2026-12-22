import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

/** هيدر بسيط: اسم النظام، اسم الدكتور، وزرار الخروج. بياخد البيانات كـinputs. */
@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  readonly doctorName = input<string>('');
  readonly logout = output<void>();
}
