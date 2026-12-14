import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrors } from '../../../core/utils/error.util';

// Backend (Identity) ile aynı kural: 8+ karakter, büyük, küçük, rakam, özel karakter
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const p = group.get('password')?.value;
  const c = group.get('confirmPassword')?.value;
  return p === c ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card">
      <h2>Kayıt Ol</h2>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label
          >Ad
          <input formControlName="firstName" autocomplete="given-name" />
        </label>
        @if (form.controls.firstName.touched && form.controls.firstName.invalid) {
          <small class="err">Ad zorunludur (en fazla 50 karakter).</small>
        }

        <label
          >Soyad
          <input formControlName="lastName" autocomplete="family-name" />
        </label>
        @if (form.controls.lastName.touched && form.controls.lastName.invalid) {
          <small class="err">Soyad zorunludur (en fazla 50 karakter).</small>
        }

        <label
          >E-posta
          <input type="email" formControlName="email" autocomplete="email" />
        </label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <small class="err">Geçerli bir e-posta girin.</small>
        }

        <label
          >Şifre
          <input type="password" formControlName="password" autocomplete="new-password" />
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <small class="err">
            En az 8 karakter; büyük harf, küçük harf, rakam ve özel karakter içermeli.
          </small>
        }

        <label
          >Şifre (tekrar)
          <input type="password" formControlName="confirmPassword" autocomplete="new-password" />
        </label>
        @if (form.controls.confirmPassword.touched && form.hasError('mismatch')) {
          <small class="err">Şifreler eşleşmiyor.</small>
        }

        @for (e of errors(); track e) {
          <div class="alert">{{ e }}</div>
        }

        <button type="submit" [disabled]="loading()">
          {{ loading() ? 'Kaydediliyor...' : 'Kayıt Ol' }}
        </button>
      </form>

      <p>Zaten hesabın var mı? <a routerLink="/login">Giriş yap</a></p>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errors = signal<string[]>([]);

  readonly form = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(PASSWORD_PATTERN)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errors.set([]);

    const { confirmPassword, ...payload } = this.form.getRawValue();

    this.auth.register(payload).subscribe({
      next: () => this.router.navigateByUrl('/'), // register aynı zamanda token döndürüyor
      error: (err) => {
        this.errors.set(extractErrors(err));
        this.loading.set(false);
      },
    });
  }
}
