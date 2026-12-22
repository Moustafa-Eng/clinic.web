import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SessionService } from '@core/auth/session.service';
import { AuthApiService } from '@features/auth/services/auth-api.service';
import { Header } from '../header/header';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell implements OnInit {
  private readonly authApi = inject(AuthApiService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  readonly doctorName = this.session.fullName;
  ngOnInit(): void {
    this.authApi.me().subscribe({
      next: (doctor) => this.session.updateFullName(doctor.fullName),
      error: () => {
      },
    });
  }
  logout(): void {
    this.session.clear();
    void this.router.navigate(['/login']);
  }
}
