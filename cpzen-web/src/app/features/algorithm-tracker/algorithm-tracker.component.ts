import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, AlgorithmTracker } from '../../core/services/api.service';

@Component({
  selector: 'app-algorithm-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Algorithm Tracker</h1>
        <button class="btn btn-primary" (click)="openAddModal()">+ Add Algorithm</button>
      </div>

      <div class="tracker-grid">
        @for (item of trackers(); track item.id) {
          <div class="tracker-card">
            <h3>{{ item.algorithmName }}</h3>
            <span class="badge" [class]="item.proficiency.toLowerCase()">{{ item.proficiency }}</span>
            <div class="actions">
              <button class="btn btn-sm btn-ghost" (click)="openDeleteModal(item.id)">Delete</button>
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            <p>No algorithms tracked yet. Start tracking your progress!</p>
          </div>
        }
      </div>
    </div>

    @if (showAddModal()) {
      <div class="modal-overlay" (click)="showAddModal.set(false)">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>Add Algorithm</h2>
          <div class="form-group">
            <label>Algorithm Name</label>
            <input class="form-input" [(ngModel)]="newAlgorithmName" placeholder="e.g. Segment Tree" (keyup.enter)="confirmAddTracker()" autofocus />
          </div>
          <div class="modal-actions">
            <button class="btn btn-ghost" (click)="showAddModal.set(false)">Cancel</button>
            <button class="btn btn-primary" (click)="confirmAddTracker()" [disabled]="saving() || !newAlgorithmName().trim()">
              {{ saving() ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    }

    @if (showDeleteModal()) {
      <div class="modal-overlay" (click)="showDeleteModal.set(false)">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>Confirm Delete</h2>
          <p>Are you sure you want to delete this tracked algorithm? This cannot be undone.</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" (click)="showDeleteModal.set(false)">Cancel</button>
            <button class="btn btn-danger" style="background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: var(--radius-sm); cursor: pointer; font-weight: 600;" (click)="confirmDeleteTracker()">Delete</button>
          </div>
        </div>
      </div>
    }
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

    /* Modal Styles */
    .modal-overlay {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center;
      z-index: 9999;
    }
    .modal {
      background: var(--surface-1); padding: 2rem;
      border-radius: 16px; border: 1px solid var(--border);
      width: 100%; max-width: 420px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .modal h2 { margin-top: 0; margin-bottom: 1.25rem; font-size: 1.25rem; }
    .modal p { color: var(--text-2); margin-bottom: 1.5rem; line-height: 1.5; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-2); }
    .form-input { 
      width: 100%; padding: 0.75rem; border: 1px solid var(--border); 
      background: var(--surface-2); border-radius: 8px; color: var(--text-1); 
      font-size: 1rem;
    }
    .form-input:focus { outline: none; border-color: var(--primary); }
    .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem; }
  `]
})
export class AlgorithmTrackerComponent implements OnInit {
  trackers = signal<AlgorithmTracker[]>([]);
  
  showAddModal = signal(false);
  newAlgorithmName = signal('');
  saving = signal(false);

  showDeleteModal = signal(false);
  trackerToDelete = signal<string | null>(null);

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

  openAddModal() {
    this.newAlgorithmName.set('');
    this.showAddModal.set(true);
  }

  confirmAddTracker() {
    const name = this.newAlgorithmName().trim();
    if (!name) return;
    
    this.saving.set(true);
    this.api.createAlgorithmTracker({
      algorithmName: name,
      proficiency: 'Beginner'
    }).subscribe({
      next: () => {
        this.loadTrackers();
        this.saving.set(false);
        this.showAddModal.set(false);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
      }
    });
  }

  openDeleteModal(id: string) {
    this.trackerToDelete.set(id);
    this.showDeleteModal.set(true);
  }

  confirmDeleteTracker() {
    const id = this.trackerToDelete();
    if (!id) return;

    this.api.deleteAlgorithmTracker(id).subscribe({
      next: () => {
        this.loadTrackers();
        this.showDeleteModal.set(false);
        this.trackerToDelete.set(null);
      },
      error: console.error
    });
  }
}
