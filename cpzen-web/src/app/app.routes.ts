import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./features/landing/landing.component').then(m => m.LandingComponent)
    },
    {
        path: 'auth',
        children: [
            {
                path: 'login',
                loadComponent: () =>
                    import('./features/auth/login.component').then(m => m.LoginComponent)
            },
            {
                path: 'signup',
                loadComponent: () =>
                    import('./features/auth/signup.component').then(m => m.SignupComponent)
            },
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard]
    },
    {
        path: 'code-vault',
        loadComponent: () =>
            import('./features/code-vault/code-vault.component').then(m => m.CodeVaultComponent),
        canActivate: [authGuard]
    },
    {
        path: 'templates',
        loadComponent: () =>
            import('./features/templates/templates.component').then(m => m.TemplatesComponent),
        canActivate: [authGuard]
    },
    {
        path: 'contests',
        loadComponent: () =>
            import('./features/contests/contests.component').then(m => m.ContestsComponent)
    },
    {
        path: 'algorithm-tracker',
        loadComponent: () =>
            import('./features/algorithm-tracker/algorithm-tracker.component').then(m => m.AlgorithmTrackerComponent),
        canActivate: [authGuard]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
