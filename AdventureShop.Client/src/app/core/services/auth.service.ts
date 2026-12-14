import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { AuthResponse, LoginRequest, MeResponse, RegisterRequest } from '../models/auth.models';
import { decodeUser } from '../utils/jwt.util';
import { Router } from '@angular/router';

const TOKEN_KEY = 'adventureshop_omerozturk_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(this.readToken());

  readonly token = this._token.asReadonly();
  readonly user = computed(() => {
    const t = this._token();
    return t ? decodeUser(t) : null;
  });

  isLoggedIn(): boolean {
    const u = this.user();
    return !!u && u.exp * 1000 > Date.now();
  }

  hasRole(role: string): boolean {
    return this.user()?.roles.includes(role) ?? false;
  }

  register(req: RegisterRequest) {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, req)
      .pipe(tap((res) => this.storeToken(res)));
  }

  login(req: LoginRequest) {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, req)
      .pipe(tap((res) => this.storeToken(res)));
  }

  me() {
    return this.http.get<MeResponse>(`${API_URL}/auth/me`);
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
    if (redirectToLogin) {
      this.router.navigate(['login'], {
        queryParams: { returnUrl: this.router.url },
      });
    }
  }

  private storeToken(res: AuthResponse): void {
    if (res.succeeded && res.token) {
      localStorage.setItem(TOKEN_KEY, res.token);
      this._token.set(res.token);
    }
  }

  private readToken(): string | null {
    try {
      const t = localStorage.getItem(TOKEN_KEY);
      if (!t) return null;
      const u = decodeUser(t);
      return u && u.exp * 1000 > Date.now() ? t : null; // süresi dolmuşsa at
    } catch {
      return null;
    }
  }
}
