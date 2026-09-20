import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// --- Interfaces ---
export interface CodeSnippet {
    id: string;
    title: string;
    language: string;
    code: string;
    topicTag?: string;
    judge?: string;
    problemUrl?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Template {
    id: string;
    title: string;
    language: string;
    code: string;
    category?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Contest {
    id: string;
    externalId: number;
    title: string;
    judge: string;
    url: string;
    startTime: string;
    endTime: string;
    durationSeconds: number;
    difficulty?: string;
    isBookmarked: boolean;
}

export interface AlgorithmTracker {
    id: string;
    algorithmName: string;
    proficiency: string;
    resources?: string;
    practiceProblems?: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserProfile {
    id: string;
    email: string;
    displayName: string;
    avatarUrl?: string;
    snippetCount: number;
    templateCount: number;
    createdAt: string;
}

// --- Service ---
@Injectable({ providedIn: 'root' })
export class ApiService {
    private baseUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    // --- Auth ---
    syncUser(): Observable<UserProfile> {
        return this.http.post<UserProfile>(`${this.baseUrl}/auth/sync`, {});
    }

    getMe(): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.baseUrl}/auth/me`);
    }

    updateProfile(data: { displayName?: string; avatarUrl?: string }): Observable<UserProfile> {
        return this.http.put<UserProfile>(`${this.baseUrl}/auth/me`, data);
    }

    // --- Snippets ---
    getSnippets(filters?: { language?: string; topic?: string; judge?: string }): Observable<CodeSnippet[]> {
        let params = new HttpParams();
        if (filters?.language) params = params.set('language', filters.language);
        if (filters?.topic) params = params.set('topic', filters.topic);
        if (filters?.judge) params = params.set('judge', filters.judge);
        return this.http.get<CodeSnippet[]>(`${this.baseUrl}/snippets`, { params });
    }

    getSnippet(id: string): Observable<CodeSnippet> {
        return this.http.get<CodeSnippet>(`${this.baseUrl}/snippets/${id}`);
    }

    createSnippet(data: Partial<CodeSnippet>): Observable<CodeSnippet> {
        return this.http.post<CodeSnippet>(`${this.baseUrl}/snippets`, data);
    }

    updateSnippet(id: string, data: Partial<CodeSnippet>): Observable<CodeSnippet> {
        return this.http.put<CodeSnippet>(`${this.baseUrl}/snippets/${id}`, data);
    }

    deleteSnippet(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/snippets/${id}`);
    }

    // --- Templates ---
    getTemplates(filters?: { language?: string; category?: string }): Observable<Template[]> {
        let params = new HttpParams();
        if (filters?.language) params = params.set('language', filters.language);
        if (filters?.category) params = params.set('category', filters.category);
        return this.http.get<Template[]>(`${this.baseUrl}/templates`, { params });
    }

    getTemplate(id: string): Observable<Template> {
        return this.http.get<Template>(`${this.baseUrl}/templates/${id}`);
    }

    createTemplate(data: Partial<Template>): Observable<Template> {
        return this.http.post<Template>(`${this.baseUrl}/templates`, data);
    }

    updateTemplate(id: string, data: Partial<Template>): Observable<Template> {
        return this.http.put<Template>(`${this.baseUrl}/templates/${id}`, data);
    }

    deleteTemplate(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/templates/${id}`);
    }

    // --- Contests ---
    getContests(judge?: string): Observable<Contest[]> {
        let params = new HttpParams();
        if (judge) params = params.set('judge', judge);
        return this.http.get<Contest[]>(`${this.baseUrl}/contests`, { params });
    }

    bookmarkContest(contestId: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/contests/${contestId}/bookmark`, {});
    }

    removeBookmark(contestId: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/contests/${contestId}/bookmark`);
    }

    syncContests(): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.baseUrl}/contests/sync`, {});
    }

    // --- Algorithm Tracker ---
    getAlgorithmTrackers(): Observable<AlgorithmTracker[]> {
        return this.http.get<AlgorithmTracker[]>(`${this.baseUrl}/algorithmtracker`);
    }

    createAlgorithmTracker(data: Partial<AlgorithmTracker>): Observable<AlgorithmTracker> {
        return this.http.post<AlgorithmTracker>(`${this.baseUrl}/algorithmtracker`, data);
    }

    updateAlgorithmTracker(id: string, data: Partial<AlgorithmTracker>): Observable<AlgorithmTracker> {
        return this.http.put<AlgorithmTracker>(`${this.baseUrl}/algorithmtracker/${id}`, data);
    }

    deleteAlgorithmTracker(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/algorithmtracker/${id}`);
    }
}
