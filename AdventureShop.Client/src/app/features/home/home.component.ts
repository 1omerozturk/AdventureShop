import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { MeResponse } from '../../core/models/auth.models';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-home',
  template: `
    <div class="card">
      <h2>Hoş geldin, {{ auth.user()?.name }}</h2>
      <p>E-posta: {{ auth.user()?.email }}</p>
      <p>Roller: {{ auth.user()?.roles?.join(', ') }}</p>

      <button (click)="callMe()">API'ye sor (GET /api/auth/me)</button>

      @if (me(); as m) {
        <pre>{{ m | json }}</pre>
      }
      @if (error()) {
        <div class="alert">{{ error() }}</div>
      }
    </div>
  `,
  imports: [JsonPipe],
})
export class HomeComponent {
  readonly auth = inject(AuthService);
  readonly me = signal<MeResponse | null>(null);
  readonly error = signal('');

  callMe(): void {
    this.error.set('');
    this.auth.me().subscribe({
      next: (r) => this.me.set(r),
      error: () => this.error.set('İstek başarısız oldu.'),
    });
  }
}