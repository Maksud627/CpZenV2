import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [RouterLink],
    template: `
    <div class="landing">
      <!-- Hero -->
      <section class="hero">
        <div class="hero-content">
          <div class="hero-badge">🚀 Built for Competitive Programmers</div>
          <h1>Your <span class="gradient-text">Competitive Programming</span> Command Center</h1>
          <p class="hero-subtitle">
            Store your solutions, track contests across 12+ judges, organize templates,
            and accelerate your coding journey — all in one place.
          </p>
          <div class="hero-actions">
            <a routerLink="/auth/signup" class="btn btn-primary btn-lg">Get Started Free</a>
            <a routerLink="/contests" class="btn btn-ghost btn-lg">View Contests →</a>
          </div>
          <div class="hero-stats">
            <div class="stat"><span class="stat-value">12+</span><span class="stat-label">Online Judges</span></div>
            <div class="stat"><span class="stat-value">20+</span><span class="stat-label">Languages</span></div>
            <div class="stat"><span class="stat-value">100%</span><span class="stat-label">Free</span></div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="features">
        <h2 class="section-title">Everything you need, nothing you don't</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <div class="feature-icon">📁</div>
            <h3>Code Vault</h3>
            <p>Save and organize your solutions by language, topic, and judge. Never lose a solution again.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">📋</div>
            <h3>Template Library</h3>
            <p>Store reusable templates — segment trees, graph algorithms, DP patterns — ready to go.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🏆</div>
            <h3>Contest Tracker</h3>
            <p>Upcoming contests from Codeforces, AtCoder, LeetCode, CodeChef, and 8 more judges.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">📊</div>
            <h3>Profile Stats</h3>
            <p>Unified view of your competitive programming stats across multiple online judges.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🗺️</div>
            <h3>Topic Roadmap</h3>
            <p>Curated problem lists organized by topic and difficulty — like NeetCode, but customizable.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🧠</div>
            <h3>Algorithm Tracker</h3>
            <p>Track your proficiency across algorithms. Visualize strengths and weaknesses.</p>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta">
        <h2>Ready to level up your CP game?</h2>
        <p>Join CpZen and stop wasting time managing your competitive programming workflow.</p>
        <a routerLink="/auth/signup" class="btn btn-primary btn-lg">Create Free Account</a>
      </section>

      <!-- Footer -->
      <footer class="footer">
        <div class="footer-content">
          <span class="footer-brand">⚡ CpZen</span>
          <span class="footer-copy">© 2026 CpZen. Built with 💜 for competitive programmers.</span>
        </div>
      </footer>
    </div>
  `,
    styles: [`
    .landing { color: var(--text-1); }

    /* Hero */
    .hero {
      padding: 6rem 2rem 4rem;
      text-align: center;
      max-width: 800px;
      margin: 0 auto;
    }

    .hero-badge {
      display: inline-block;
      padding: 0.4rem 1rem;
      border-radius: 100px;
      background: var(--primary-alpha);
      color: var(--primary);
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
    }

    .hero h1 {
      font-size: 3.2rem;
      font-weight: 800;
      line-height: 1.15;
      margin-bottom: 1.25rem;
      letter-spacing: -0.02em;
    }

    .gradient-text {
      background: linear-gradient(135deg, var(--primary), var(--accent));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      font-size: 1.15rem;
      color: var(--text-2);
      line-height: 1.7;
      max-width: 600px;
      margin: 0 auto 2rem;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin-bottom: 3rem;
    }

    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 3rem;
    }

    .stat { text-align: center; }
    .stat-value { display: block; font-size: 1.75rem; font-weight: 800; color: var(--primary); }
    .stat-label { font-size: 0.85rem; color: var(--text-3); }

    /* Features */
    .features {
      padding: 4rem 2rem;
      max-width: 1100px;
      margin: 0 auto;
    }

    .section-title {
      text-align: center;
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 3rem;
    }

    .feature-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .feature-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 2rem;
      transition: all 0.3s;
    }

    .feature-card:hover {
      border-color: var(--primary-alpha);
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
    }

    .feature-icon { font-size: 2rem; margin-bottom: 1rem; }
    .feature-card h3 { font-size: 1.15rem; font-weight: 700; margin-bottom: 0.5rem; }
    .feature-card p { color: var(--text-2); font-size: 0.9rem; line-height: 1.6; }

    /* CTA */
    .cta {
      text-align: center;
      padding: 5rem 2rem;
      background: var(--surface-1);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }

    .cta h2 { font-size: 2rem; margin-bottom: 1rem; }
    .cta p { color: var(--text-2); margin-bottom: 2rem; max-width: 500px; margin-left: auto; margin-right: auto; }

    /* Footer */
    .footer {
      padding: 2rem;
      text-align: center;
    }

    .footer-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1100px;
      margin: 0 auto;
    }

    .footer-brand { font-weight: 700; font-size: 1.1rem; }
    .footer-copy { color: var(--text-3); font-size: 0.85rem; }

    @media (max-width: 768px) {
      .hero h1 { font-size: 2.2rem; }
      .hero-actions { flex-direction: column; align-items: center; }
      .hero-stats { gap: 1.5rem; }
      .footer-content { flex-direction: column; gap: 0.5rem; }
    }
  `]
})
export class LandingComponent { }
