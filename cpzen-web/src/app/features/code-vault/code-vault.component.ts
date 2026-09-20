import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, CodeSnippet } from '../../core/services/api.service';
import { DatePipe, SlicePipe } from '@angular/common';

@Component({
  selector: 'app-code-vault',
  standalone: true,
  imports: [FormsModule, DatePipe, SlicePipe],
  template: `
    <div class="vault">
      <div class="vault-header">
        <div>
          <h1>Code Vault</h1>
          <p>{{ snippets().length }} saved solutions</p>
        </div>
        <button class="btn btn-primary" (click)="showForm.set(!showForm())">
          {{ showForm() ? '✕ Cancel' : '+ New Snippet' }}
        </button>
      </div>

      <!-- Create/Edit Form -->
      @if (showForm()) {
        <div class="snippet-form card">
          <h2>{{ editing() ? 'Edit Snippet' : 'New Snippet' }}</h2>
          <div class="form-grid">
            <div class="form-group">
              <label>Title</label>
              <input [(ngModel)]="form.title" placeholder="Two Sum - LeetCode #1" />
            </div>
            <div class="form-group">
              <label>Language</label>
              <select [(ngModel)]="form.language">
                <option value="">Select...</option>
                @for (lang of languages; track lang) {
                  <option [value]="lang">{{ lang }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label>Topic</label>
              <input [(ngModel)]="form.topicTag" placeholder="Arrays, DP, Graphs..." />
            </div>
            <div class="form-group">
              <label>Judge</label>
              <select [(ngModel)]="form.judge">
                <option value="">Any</option>
                @for (j of judges; track j) {
                  <option [value]="j">{{ j }}</option>
                }
              </select>
            </div>
            <div class="form-group full-width">
              <label>Problem URL</label>
              <input [(ngModel)]="form.problemUrl" placeholder="https://leetcode.com/problems/..." />
            </div>
            <div class="form-group full-width">
              <label>Code</label>
              <textarea [(ngModel)]="form.code" rows="12" placeholder="Paste your code here..." class="code-textarea"></textarea>
            </div>
            <div class="form-group full-width">
              <label>Notes</label>
              <textarea [(ngModel)]="form.notes" rows="3" placeholder="Key insight, time complexity..."></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" (click)="save()" [disabled]="saving()">
              {{ saving() ? 'Saving...' : (editing() ? 'Update' : 'Save') }}
            </button>
            <button class="btn btn-ghost" (click)="cancelEdit()">Cancel</button>
          </div>
        </div>
      }

      <!-- Filters -->
      <div class="filters">
        <select [(ngModel)]="filterLang" (ngModelChange)="loadSnippets()">
          <option value="">All Languages</option>
          @for (lang of languages; track lang) {
            <option [value]="lang">{{ lang }}</option>
          }
        </select>
        <input [(ngModel)]="searchTerm" placeholder="🔍 Search snippets..." class="search-input" />
      </div>

      <!-- Snippet List -->
      <div class="snippet-list">
        @for (snippet of filteredSnippets(); track snippet.id) {
          <div class="snippet-card">
            <div class="snippet-meta">
              <span class="lang-badge">{{ snippet.language }}</span>
              @if (snippet.topicTag) {
                <span class="topic-badge">{{ snippet.topicTag }}</span>
              }
              @if (snippet.judge) {
                <span class="judge-badge">{{ snippet.judge }}</span>
              }
            </div>
            <h3>{{ snippet.title }}</h3>
            <pre class="snippet-preview language-{{ getPrismLanguage(snippet.language) }}"><code [innerHTML]="highlight(snippet.code, getPrismLanguage(snippet.language))"></code></pre>
            @if (snippet.notes) {
              <p class="snippet-notes">{{ snippet.notes }}</p>
            }
            <div class="snippet-footer">
              <span class="snippet-date">{{ snippet.createdAt | date:'mediumDate' }}</span>
              <div class="snippet-actions">
                <button class="btn-icon" title="Copy" (click)="copyCode(snippet.code)">📋</button>
                <button class="btn-icon" title="Edit" (click)="edit(snippet)">✏️</button>
                <button class="btn-icon" title="Delete" (click)="confirmDelete(snippet)">🗑️</button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            <span class="empty-icon">📁</span>
            <h3>No snippets yet</h3>
            <p>Save your first solution to get started!</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .vault { max-width: 1000px; margin: 0 auto; padding: 2rem; }

    .vault-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;
    }
    .vault-header h1 { font-size: 1.75rem; font-weight: 700; }
    .vault-header p { color: var(--text-2); font-size: 0.9rem; }

    .snippet-form {
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: 16px; padding: 2rem; margin-bottom: 1.5rem;
    }
    .snippet-form h2 { font-size: 1.25rem; margin-bottom: 1.25rem; }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .full-width { grid-column: 1 / -1; }

    .code-textarea { font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 0.85rem; }

    .form-actions { display: flex; gap: 0.75rem; margin-top: 1.25rem; }

    .filters {
      display: flex; gap: 0.75rem; margin-bottom: 1.5rem;
    }
    .filters select { width: 250px; flex-shrink: 0; }
    .search-input { flex: 1; }

    .snippet-list { display: flex; flex-direction: column; gap: 1rem; }

    .snippet-card {
      background: var(--surface-1); border: 1px solid var(--border);
      border-radius: 16px; padding: 1.5rem;
      transition: border-color 0.2s;
    }
    .snippet-card:hover { border-color: var(--primary-alpha); }

    .snippet-meta { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; flex-wrap: wrap; }

    .lang-badge, .topic-badge, .judge-badge {
      padding: 0.2rem 0.6rem; border-radius: 6px;
      font-size: 0.75rem; font-weight: 600;
    }
    .lang-badge { background: var(--primary-alpha); color: var(--primary); }
    .topic-badge { background: var(--accent-alpha); color: var(--accent); }
    .judge-badge { background: var(--surface-2); color: var(--text-2); }

    .snippet-card h3 { font-size: 1.1rem; font-weight: 600; margin-bottom: 0.75rem; }

    .snippet-preview {
      background: var(--surface-2); border-radius: 8px;
      padding: 0.75rem; overflow: hidden;
      font-size: 0.8rem; font-family: 'JetBrains Mono', monospace;
      max-height: 120px; margin-bottom: 0.75rem;
    }
    .snippet-preview code { white-space: pre; }

    .snippet-notes { color: var(--text-2); font-size: 0.85rem; margin-bottom: 0.75rem; }

    .snippet-footer {
      display: flex; justify-content: space-between; align-items: center;
    }
    .snippet-date { color: var(--text-3); font-size: 0.8rem; }
    .snippet-actions { display: flex; gap: 0.25rem; }
    .btn-icon {
      background: none; border: none; cursor: pointer; padding: 0.25rem 0.5rem;
      border-radius: 6px; font-size: 1rem; transition: background 0.2s;
    }
    .btn-icon:hover { background: var(--surface-2); }

    .empty-state {
      text-align: center; padding: 4rem 2rem;
      background: var(--surface-1); border: 1px dashed var(--border);
      border-radius: 16px;
    }
    .empty-icon { font-size: 3rem; }
    .empty-state h3 { margin-top: 1rem; }
    .empty-state p { color: var(--text-2); }
  `]
})
export class CodeVaultComponent implements OnInit {
  snippets = signal<CodeSnippet[]>([]);
  showForm = signal(false);
  editing = signal(false);
  saving = signal(false);
  filterLang = '';
  searchTerm = '';
  editingId = '';

  form: Partial<CodeSnippet> = { title: '', language: '', code: '' };

  languages = ['C++', 'Python', 'Java', 'JavaScript', 'C', 'C#', 'Go', 'Rust', 'Kotlin', 'TypeScript', 'Ruby', 'Swift', 'PHP', 'Scala', 'Haskell'];
  judges = ['Codeforces', 'LeetCode', 'AtCoder', 'CodeChef', 'HackerRank', 'HackerEarth', 'UVa', 'CSES', 'TopCoder', 'Google', 'DMOJ', 'Kaggle', 'SPOJ', 'Toph', 'LightOJ', 'ProjectEuler', 'EOlymp'];

  constructor(private api: ApiService) { }

  ngOnInit() { this.loadSnippets(); }

  loadSnippets() {
    this.api.getSnippets({ language: this.filterLang || undefined }).subscribe(s => this.snippets.set(s));
  }

  filteredSnippets() {
    if (!this.searchTerm) return this.snippets();
    const term = this.searchTerm.toLowerCase();
    return this.snippets().filter(s =>
      s.title.toLowerCase().includes(term) ||
      s.code.toLowerCase().includes(term) ||
      s.topicTag?.toLowerCase().includes(term)
    );
  }

  save() {
    this.saving.set(true);
    const obs = this.editing()
      ? this.api.updateSnippet(this.editingId, this.form)
      : this.api.createSnippet(this.form);

    obs.subscribe({
      next: () => { this.cancelEdit(); this.loadSnippets(); },
      error: () => this.saving.set(false)
    });
  }

  edit(snippet: CodeSnippet) {
    this.form = { ...snippet };
    this.editingId = snippet.id;
    this.editing.set(true);
    this.showForm.set(true);
  }

  cancelEdit() {
    this.form = { title: '', language: '', code: '' };
    this.editingId = '';
    this.editing.set(false);
    this.showForm.set(false);
    this.saving.set(false);
  }

  confirmDelete(snippet: CodeSnippet) {
    if (confirm(`Delete "${snippet.title}"?`)) {
      this.api.deleteSnippet(snippet.id).subscribe(() => this.loadSnippets());
    }
  }

  copyCode(code: string) {
    navigator.clipboard.writeText(code);
  }

  getPrismLanguage(lang: string): string {
    const map: Record<string, string> = {
      'C++': 'cpp', 'Python': 'python', 'Java': 'java', 'JavaScript': 'javascript', 'TypeScript': 'typescript',
      'C': 'c', 'C#': 'csharp', 'Go': 'go', 'Rust': 'rust'
    };
    return map[lang] || 'javascript';
  }

  highlight(code: string, lang: string): string {
    const displayCode = code.length > 200 ? code.slice(0, 200) + '...' : code;
    // We would use Prism here if we loaded it globally, for now returning plain string
    return displayCode;
  }
}
