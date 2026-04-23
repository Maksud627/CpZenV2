import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, Session, User } from '@supabase/supabase-js';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private supabase: SupabaseClient;
    private sessionSubject = new BehaviorSubject<Session | null>(null);
    private userSubject = new BehaviorSubject<User | null>(null);

    session$ = this.sessionSubject.asObservable();
    user$ = this.userSubject.asObservable();

    constructor() {
        this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey);

        // Listen for auth changes
        this.supabase.auth.onAuthStateChange((_event, session) => {
            this.sessionSubject.next(session);
            this.userSubject.next(session?.user ?? null);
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
