import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, RouterLink],
    template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Welcome back</h1>
          <p>Sign in to your CpZen account</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">{{ error() }}</div>
        }

        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" [(ngModel)]="email" name="email"
                   placeholder="you@example.com" required />
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password"
                   placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-divider"><span>or continue with</span></div>

        <div class="oauth-buttons">
          <button class="btn btn-outline" (click)="loginGithub()">
            <span>🐙</span> GitHub
          </button>
          <button class="btn btn-outline" (click)="loginGoogle()">
            <span>🔵</span> Google
          </button>
        </div>

        <p class="auth-footer">
          Don't have an account? <a routerLink="/auth/signup">Sign up</a>
        </p>
      </div>
    </div>
  `,
    styles: [`
    .auth-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 64px);
      padding: 2rem;
    }

    .auth-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
    }

    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-header h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; }
    .auth-header p { color: var(--text-2); }

    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }

    .auth-divider {
      text-align: center;
      margin: 1.5rem 0;
      color: var(--text-3);
      font-size: 0.85rem;
      position: relative;
    }
    .auth-divider::before, .auth-divider::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 30%;
      height: 1px;
      background: var(--border);
    }
    .auth-divider::before { left: 0; }
    .auth-divider::after { right: 0; }

    .oauth-buttons {
      display: flex;
      gap: 0.75rem;
    }
    .oauth-buttons .btn { flex: 1; }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      color: var(--text-2);
      font-size: 0.9rem;
    }
    .auth-footer a { color: var(--primary); font-weight: 600; }
  `]
})
export class LoginComponent {
    email = '';
    password = '';
    loading = signal(false);
    error = signal('');

    constructor(
        private auth: AuthService,
        private api: ApiService,
        private router: Router
    ) { }

    async onSubmit() {
        this.loading.set(true);
        this.error.set('');
        try {
            await this.auth.signIn(this.email, this.password);
            this.api.syncUser().subscribe();
            this.router.navigate(['/dashboard']);
        } catch (e: any) {
            this.error.set(e.message || 'Login failed');
        } finally {
            this.loading.set(false);
        }
    }

    async loginGithub() {
        try {
            await this.auth.signInWithGithub();
        } catch (e: any) {
            this.error.set(e.message);
        }
    }

    async loginGoogle() {
        try {
            await this.auth.signInWithGoogle();
        } catch (e: any) {
            this.error.set(e.message);
        }
    }
}
