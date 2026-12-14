import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrors } from '../../../core/utils/error.util';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card">
      <h2>Giriş Yap</h2>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label
          >E-posta
          <input type="email" formControlName="email" autocomplete="email" />
        </label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <small class="err">Geçerli bir e-posta girin.</small>
        }

        <label
          >Şifre
          <input type="password" formControlName="password" autocomplete="current-password" />
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <small class="err">Şifre zorunludur.</small>
        }

        @for (e of errors(); track e) {
          <div class="alert">{{ e }}</div>
        }

        <button type="submit" [disabled]="loading()">
          {{ loading() ? 'Giriş yapılıyor...' : 'Giriş Yap' }}
        </button>
      </form>

      <p>Hesabın yok mu? <a routerLink="/register">Kayıt ol</a></p>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly errors = signal<string[]>([]);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errors.set([]);

    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: async () => {
          const ok = await this.router.navigateByUrl(this.safeReturnUrl());
          if (!ok) {
            console.warn('Yönlendirme başarısız oldu, ana sayfaya gidiliyor.');
            await this.router.navigateByUrl('/');
          }
        },
        error: (err) => this.errors.set(extractErrors(err)),
      });
  }

  // returnUrl sadece uygulama içi ve login/register dışı bir yol olabilir
  private safeReturnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    const valid =
      !!url &&
      url.startsWith('/') &&
      !url.startsWith('//') &&
      !url.startsWith('/login') &&
      !url.startsWith('/register');
    return valid ? url! : '/';
  }
}
