import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, Session, User } from '@supabase/supabase-js';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

// Singleton instance to prevent "Multiple GoTrueClient instances detected" in tests
const supabaseClient = createClient(environment.supabaseUrl, environment.supabaseAnonKey);

@Injectable({ providedIn: 'root' })
export class AuthService {
    private supabase: SupabaseClient = supabaseClient;
    private sessionSubject = new BehaviorSubject<Session | null>(null);
    private userSubject = new BehaviorSubject<User | null>(null);

    session$ = this.sessionSubject.asObservable();
    user$ = this.userSubject.asObservable();

    constructor(private api: ApiService) {
        // Listen for auth changes
        this.supabase.auth.onAuthStateChange((event, session) => {
            this.sessionSubject.next(session);
            this.userSubject.next(session?.user ?? null);
            if (event === 'SIGNED_IN' || (event === 'INITIAL_SESSION' && session !== null)) {
                this.api.syncUser().subscribe();
            }
        });

        // Load initial session
        this.loadSession();
    }

    private async loadSession() {
        const { data } = await this.supabase.auth.getSession();
        this.sessionSubject.next(data.session);
        this.userSubject.next(data.session?.user ?? null);
    }

    async signUp(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signUp({ email, password });
        if (error) throw error;
        return data;
    }

    async signIn(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    }

    async signInWithGithub() {
        const { data, error } = await this.supabase.auth.signInWithOAuth({
            provider: 'github',
            options: { redirectTo: window.location.origin + '/dashboard' }
        });
        if (error) throw error;
        return data;
    }

    async signInWithGoogle() {
        const { data, error } = await this.supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin + '/dashboard' }
        });
        if (error) throw error;
        return data;
    }

    async signOut() {
        await this.supabase.auth.signOut();
    }

    async resetPassword(email: string) {
        const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/auth/reset'
        });
        if (error) throw error;
    }

    async getAccessToken(): Promise<string | null> {
        const { data } = await this.supabase.auth.getSession();
        return data.session?.access_token ?? null;
    }

    get isAuthenticated(): boolean {
        return this.sessionSubject.value !== null;
    }
}
