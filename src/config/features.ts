/**
 * Feature switches for public pages.
 *
 * SHOW_LIVE_DATA turns on the landing-page sections that showcase platform data:
 * hero stats, partners, featured challenges, featured projects and recent winners.
 * Keep it off until the platform has real (non-test) challenges, projects and winners.
 *
 * Enable it by setting VITE_SHOW_LIVE_DATA=true in .env (and in the GitHub Actions
 * variables used by .github/workflows/deploy-frontend.yml for deployed builds).
 */
export const SHOW_LIVE_DATA = import.meta.env.VITE_SHOW_LIVE_DATA === 'true';
