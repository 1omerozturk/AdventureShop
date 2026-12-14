import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  template: `
    <nav class="nav">
      <a routerLink="/" class="brand">AdventureShop</a>
      <span class="spacer"></span>

      @if (auth.user(); as u) {
        <span>{{ u.name }}</span>
        <<button (click)="auth.logout()">Çıkış</button>
      } @else {
        <a routerLink="/login">Giriş</a>
        <a routerLink="/register">Kayıt Ol</a>
      }
    </nav>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
}
