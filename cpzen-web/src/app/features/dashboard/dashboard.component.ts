import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, UserProfile } from '../../core/services/api.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <h1>Welcome back, <span class="gradient-text">{{ profile()?.displayName || 'Champion' }}</span> 👋</h1>
        <p>Here's your competitive programming overview</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📁</div>
          <div class="stat-info">
            <span class="stat-value">{{ profile()?.snippetCount || 0 }}</span>
            <span class="stat-label">Saved Solutions</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📋</div>
          <div class="stat-info">
            <span class="stat-value">{{ profile()?.templateCount || 0 }}</span>
            <span class="stat-label">Templates</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-info">
            <span class="stat-value">{{ upcomingContests() }}</span>
            <span class="stat-label">Upcoming Contests</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-info">
            <span class="stat-value">—</span>
            <span class="stat-label">Problems Solved</span>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="action-grid">
          <a routerLink="/code-vault" class="action-card">
            <span class="action-icon">📁</span>
            <span class="action-label">Open Code Vault</span>
          </a>
          <a routerLink="/templates" class="action-card">
            <span class="action-icon">📋</span>
            <span class="action-label">Browse Templates</span>
          </a>
          <a routerLink="/contests" class="action-card">
            <span class="action-icon">🏆</span>
            <span class="action-label">View Contests</span>
          </a>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .dashboard { max-width: 1100px; margin: 0 auto; padding: 2rem; }

    .dashboard-header { margin-bottom: 2rem; }
    .dashboard-header h1 { font-size: 2rem; font-weight: 700; }
    .dashboard-header p { color: var(--text-2); margin-top: 0.25rem; }

    .gradient-text {
      background: linear-gradient(135deg, var(--primary), var(--accent));
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }

    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem; margin-bottom: 3rem;
    }

    .stat-card {
      display: flex; align-items: center; gap: 1rem;
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: 16px; padding: 1.5rem;
      transition: all 0.2s;
    }
    .stat-card:hover { border-color: var(--primary-alpha); transform: translateY(-2px); }

    .stat-icon { font-size: 2rem; }
    .stat-value { display: block; font-size: 1.5rem; font-weight: 800; }
    .stat-label { font-size: 0.8rem; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.05em; }

    .quick-actions h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem; }

    .action-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;
    }

    .action-card {
      display: flex; flex-direction: column; align-items: center;
      gap: 0.75rem; padding: 2rem;
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: 16px; text-decoration: none; color: var(--text-1);
      transition: all 0.2s;
    }
    .action-card:hover { border-color: var(--primary); background: var(--primary-alpha); }
    .action-icon { font-size: 2rem; }
    .action-label { font-weight: 600; font-size: 0.9rem; }
  `]
})
export class DashboardComponent implements OnInit {
    profile = signal<UserProfile | null>(null);
    upcomingContests = signal<number | string>('—');

    constructor(private api: ApiService) { }

    ngOnInit() {
        this.api.syncUser().subscribe({
            next: user => this.profile.set(user),
            error: () => this.api.getMe().subscribe(user => this.profile.set(user))
        });
        
        this.api.getContests().subscribe({
            next: contests => this.upcomingContests.set(contests.length),
            error: () => this.upcomingContests.set('Error')
        });
    }
}
