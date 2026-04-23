import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [FormsModule, RouterLink],
    template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Create your account</h1>
          <p>Start your competitive programming journey</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert alert-success">{{ success() }}</div>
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
                   placeholder="Minimum 6 characters" required minlength="6" />
          </div>
          <div class="form-group">
            <label for="confirm">Confirm Password</label>
            <input id="confirm" type="password" [(ngModel)]="confirmPassword" name="confirm"
                   placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading()">
            {{ loading() ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
    styles: [`
    .auth-page {
      display: flex; align-items: center; justify-content: center;
      min-height: calc(100vh - 64px); padding: 2rem;
    }
    .auth-card {
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: 20px; padding: 2.5rem; width: 100%; max-width: 420px;
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-header h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; }
    .auth-header p { color: var(--text-2); }
    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-2); font-size: 0.9rem; }
    .auth-footer a { color: var(--primary); font-weight: 600; }
  `]
})
export class SignupComponent {
    email = '';
    password = '';
    confirmPassword = '';
    loading = signal(false);
    error = signal('');
    success = signal('');

    constructor(private auth: AuthService, private router: Router) { }

    async onSubmit() {
        if (this.password !== this.confirmPassword) {
            this.error.set('Passwords do not match');
            return;
        }
        this.loading.set(true);
        this.error.set('');
        this.success.set('');
        try {
            await this.auth.signUp(this.email, this.password);
            this.success.set('Account created! Check your email to confirm your account.');
        } catch (e: any) {
            this.error.set(e.message || 'Signup failed');
        } finally {
            this.loading.set(false);
        }
    }
}
