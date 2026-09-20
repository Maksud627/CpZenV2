import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, AlgorithmTracker } from '../../core/services/api.service';

@Component({
  selector: 'app-algorithm-tracker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Algorithm Tracker</h1>
        <button class="btn btn-primary" (click)="addTracker()">Add Algorithm</button>
      </div>

      <div class="tracker-grid">
        @for (item of trackers(); track item.id) {
          <div class="tracker-card">
            <h3>{{ item.algorithmName }}</h3>
            <span class="badge" [class]="item.proficiency.toLowerCase()">{{ item.proficiency }}</span>
            <div class="actions">
              <button class="btn btn-sm btn-ghost" (click)="deleteTracker(item.id)">Delete</button>
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            <p>No algorithms tracked yet. Start tracking your progress!</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    
    .tracker-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem;
    }
    
    .tracker-card {
      background: var(--surface-1); border: 1px solid var(--border);
      padding: 1.5rem; border-radius: 12px;
    }
    .tracker-card h3 { margin-bottom: 0.5rem; }
    
    .badge {
      display: inline-block; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600;
    }
    .badge.beginner { background: #fee2e2; color: #b91c1c; }
    .badge.intermediate { background: #fef08a; color: #a16207; }
    .badge.advanced { background: #bbf7d0; color: #15803d; }
    .badge.expert { background: #e9d5ff; color: #7e22ce; }

    .actions { margin-top: 1rem; }
    .empty-state { grid-column: 1 / -1; text-align: center; color: var(--text-2); padding: 3rem; background: var(--surface-1); border-radius: 12px; }
  `]
})
export class AlgorithmTrackerComponent implements OnInit {
  trackers = signal<AlgorithmTracker[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadTrackers();
  }

  loadTrackers() {
    this.api.getAlgorithmTrackers().subscribe({
      next: data => this.trackers.set(data),
      error: console.error
    });
  }

  addTracker() {
    const name = prompt('Algorithm Name:');
    if (!name) return;
    
    this.api.createAlgorithmTracker({
      algorithmName: name,
      proficiency: 'Beginner'
    }).subscribe({
      next: () => this.loadTrackers(),
      error: console.error
    });
  }

  deleteTracker(id: string) {
    if (confirm('Are you sure?')) {
      this.api.deleteAlgorithmTracker(id).subscribe({
        next: () => this.loadTrackers(),
        error: console.error
      });
    }
  }
}
