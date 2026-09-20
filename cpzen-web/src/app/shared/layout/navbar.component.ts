import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive, AsyncPipe],
    template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <a routerLink="/" class="logo">
          <img src="/cpicon.ico" alt="CpZen Logo" class="logo-img" />
          <div class="logo-text-wrapper">
            <span class="logo-text">CpZen</span>
            <span class="logo-subtext">for the Competitive Programmers</span>
          </div>
        </a>
      </div>

      <div class="navbar-links">
        <a routerLink="/contests" routerLinkActive="active">Contests</a>

        @if (auth.user$ | async) {
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/code-vault" routerLinkActive="active">Code Vault</a>
          <a routerLink="/templates" routerLinkActive="active">Templates</a>
          <a routerLink="/algorithm-tracker" routerLinkActive="active">Algorithm Tracker</a>
        }
      </div>

      <div class="navbar-actions">
        @if (auth.user$ | async; as user) {
          <span class="user-email">{{ user.email }}</span>
          <button class="btn btn-ghost" (click)="logout()">Logout</button>
        } @else {
          <a routerLink="/auth/login" class="btn btn-ghost">Login</a>
          <a routerLink="/auth/signup" class="btn btn-primary">Sign Up</a>
        }
      </div>
    </nav>
  `,
    styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      height: 64px;
      background: var(--surface-1);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(12px);
    }

    .navbar-brand .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
    }
    
    .logo-text-wrapper {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }

    .logo-text {
      font-weight: 700;
      font-size: 1.5rem;
      color: var(--text-1);
    }

    .logo-subtext {
      font-size: 0.65rem;
      color: var(--text-2);
      font-weight: 500;
      letter-spacing: 0.5px;
    }

    .logo-img { height: 32px; width: auto; object-fit: contain; }

    .navbar-links {
      display: flex;
      gap: 0.25rem;
    }

    .navbar-links a {
      padding: 0.5rem 1rem;
      border-radius: 8px;
      text-decoration: none;
      color: var(--text-2);
      font-weight: 500;
      font-size: 0.9rem;
      transition: all 0.2s;
    }

    .navbar-links a:hover { background: var(--surface-2); color: var(--text-1); }
    .navbar-links a.active { background: var(--primary-alpha); color: var(--primary); }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .user-email {
      color: var(--text-2);
      font-size: 0.85rem;
    }
  `]
})
export class NavbarComponent {
    constructor(public auth: AuthService) { }

    async logout() {
        await this.auth.signOut();
        window.location.href = '/';
    }
}
