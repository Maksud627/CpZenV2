import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Template } from '../../core/services/api.service';
import { DatePipe, SlicePipe } from '@angular/common';

@Component({
    selector: 'app-templates',
    standalone: true,
    imports: [FormsModule, DatePipe, SlicePipe],
    templateUrl: './templates.component.html',
    styleUrl: './templates.component.css'
})
export class TemplatesComponent implements OnInit {
    templates = signal<Template[]>([]);
    showForm = signal(false);
    editing = signal(false);
    saving = signal(false);
    filterCategory = '';
    searchTerm = '';
    editingId = '';
    form: Partial<Template> = { title: '', language: '', code: '' };
    languages = ['C++', 'Python', 'Java', 'JavaScript', 'C', 'Go', 'Rust', 'Kotlin', 'TypeScript'];
    categories = ['Data Structures', 'Graph', 'Dynamic Programming', 'Math', 'String', 'Geometry', 'Greedy', 'Number Theory'];

    constructor(private api: ApiService) { }
    ngOnInit() { this.loadTemplates(); }

    loadTemplates() {
        this.api.getTemplates({ category: this.filterCategory || undefined }).subscribe(t => this.templates.set(t));
    }

    filteredTemplates() {
        if (!this.searchTerm) return this.templates();
        const term = this.searchTerm.toLowerCase();
        return this.templates().filter(t =>
            t.title.toLowerCase().includes(term) || t.code.toLowerCase().includes(term) || t.category?.toLowerCase().includes(term)
        );
    }

    save() {
        this.saving.set(true);
        const obs = this.editing() ? this.api.updateTemplate(this.editingId, this.form) : this.api.createTemplate(this.form);
        obs.subscribe({ next: () => { this.cancelEdit(); this.loadTemplates(); }, error: () => this.saving.set(false) });
    }

    edit(tpl: Template) {
        this.form = { ...tpl }; this.editingId = tpl.id;
        this.editing.set(true); this.showForm.set(true);
    }

    cancelEdit() {
        this.form = { title: '', language: '', code: '' }; this.editingId = '';
        this.editing.set(false); this.showForm.set(false); this.saving.set(false);
    }

    confirmDelete(tpl: Template) {
        if (confirm(`Delete "${tpl.title}"?`)) {
            this.api.deleteTemplate(tpl.id).subscribe(() => this.loadTemplates());
        }
    }

    copy(code: string) { navigator.clipboard.writeText(code); }
}
