import { Component, OnInit, signal } from '@angular/core';
import { ApiService, Contest } from '../../core/services/api.service';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contests',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="contests-page animate-in">
      <div class="page-header">
        <div>
          <h1>Contest Tracker</h1>
          <p>Upcoming contests from Codeforces, AtCoder, LeetCode & more</p>
        </div>
        <div class="header-filters" style="display: flex; gap: 0.5rem; align-items: center;">
          <button class="btn btn-outline" style="padding: 0.5rem 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--surface-2); cursor: pointer;" (click)="sync()" [disabled]="syncing()">
            {{ syncing() ? 'Syncing...' : 'Sync Contests' }}
          </button>
          <select [(ngModel)]="filterJudge" (ngModelChange)="load()">
            <option value="">All Platforms</option>
            @for (j of judges; track j) {
              <option [value]="j">{{ j }}</option>
            }
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-container animate-in">
          <div class="spinner"></div>
          <span>Fetching upcoming contests…</span>
        </div>
      } @else {
        <div class="contests-grid">
          @for (contest of contests(); track contest.id) {
            <div class="contest-card" [class.bookmarked]="contest.isBookmarked">
              <div class="contest-card-header">
                <span class="judge-badge badge badge-primary">{{ contest.judge }}</span>
                <button class="bookmark-btn" (click)="toggleBookmark(contest)"
                  [title]="contest.isBookmarked ? 'Remove bookmark' : 'Bookmark'">
                  {{ contest.isBookmarked ? '★' : '☆' }}
                </button>
              </div>

              <h3 class="contest-title">
                <a [href]="contest.url" target="_blank" rel="noopener">{{ contest.title }}</a>
              </h3>

              <div class="contest-meta">
                <div class="meta-item">
                  <span class="meta-icon">🗓️</span>
                  <span>{{ contest.startTime | date:'MMM d, y · h:mm a' }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-icon">⏱️</span>
                  <span>{{ formatDuration(contest.durationSeconds) }}</span>
                </div>
              </div>

              <div class="contest-footer">
                <span class="time-until" [class.live]="getTimeUntil(contest.startTime) === 'Live now!'">
                  {{ getTimeUntil(contest.startTime) }}
                </span>
                <a [href]="contest.url" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
                  Register →
                </a>
              </div>
            </div>
          } @empty {
            <div class="empty-state" style="grid-column: 1 / -1">
              <span class="empty-icon">🏆</span>
              <h3>No contests found</h3>
              <p>Try a different platform filter, or check back later.</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .contests-page { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }

    .page-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap;
    }
    .page-header h1 { font-size: 1.75rem; font-weight: 800; }
    .page-header p { color: var(--text-2); margin-top: 0.25rem; font-size: 0.9rem; }

    .header-filters select { width: 200px; flex-shrink: 0; }

    .contests-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.25rem;
    }

    .contest-card {
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 1.5rem;
      display: flex; flex-direction: column; gap: 0.875rem;
      transition: all var(--transition);
    }
    .contest-card:hover {
      border-color: rgba(124, 58, 237, 0.35);
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    .contest-card.bookmarked { border-color: rgba(245, 158, 11, 0.35); }

    .contest-card-header {
      display: flex; justify-content: space-between; align-items: center;
    }

    .judge-badge { font-size: 0.7rem; }

    .bookmark-btn {
      background: none; border: none; cursor: pointer;
      font-size: 1.25rem; color: var(--text-3); transition: color var(--transition);
      padding: 0.25rem;
    }
    .bookmark-btn:hover { color: var(--warning); }
    .bookmarked .bookmark-btn { color: var(--warning); }

    .contest-title {
      font-size: 1rem; font-weight: 600; line-height: 1.4;
    }
    .contest-title a { color: var(--text-1); text-decoration: none; }
    .contest-title a:hover { color: var(--primary-light); }

    .contest-meta { display: flex; flex-direction: column; gap: 0.4rem; }
    .meta-item {
      display: flex; align-items: center; gap: 0.5rem;
      font-size: 0.85rem; color: var(--text-2);
    }

    .contest-footer {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: auto; padding-top: 0.5rem; border-top: 1px solid var(--border);
    }

    .time-until {
      font-size: 0.85rem; font-weight: 700; color: var(--accent);
    }
    .time-until.live {
      color: var(--success);
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    @media (max-width: 640px) {
      .contests-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ContestsComponent implements OnInit {
  contests = signal<Contest[]>([]);
  filterJudge = '';
  loading = signal(true);
  syncing = signal(false);
  judges = ['Codeforces', 'AtCoder', 'LeetCode', 'CodeChef', 'HackerRank', 'HackerEarth', 'TopCoder', 'Google', 'CSES', 'DMOJ', 'Kaggle', 'SPOJ', 'UVa', 'Toph', 'LightOJ', 'ProjectEuler', 'EOlymp'];

  constructor(private api: ApiService) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getContests(this.filterJudge || undefined).subscribe({
      next: c => { this.contests.set(c); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  sync() {
    if (this.syncing()) return;
    this.syncing.set(true);
    this.api.syncContests().subscribe({
      next: () => {
        this.syncing.set(false);
        this.load();
      },
      error: () => {
        this.syncing.set(false);
        // We might want basic error handling here if auth fails
        // But for now just stop the loading state
      }
    });
  }

  toggleBookmark(contest: Contest) {
    const obs = contest.isBookmarked
      ? this.api.removeBookmark(contest.id)
      : this.api.bookmarkContest(contest.id);
    obs.subscribe(() => {
      this.contests.update(list =>
        list.map(c => c.id === contest.id ? { ...c, isBookmarked: !c.isBookmarked } : c)
      );
    });
  }

  getTimeUntil(startTime: string): string {
    const diff = new Date(startTime).getTime() - Date.now();
    if (diff < 0) return 'Live now!';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }
}
