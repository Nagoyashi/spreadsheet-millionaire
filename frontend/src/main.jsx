import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import { initSentry } from './sentry'
import { initPostHog } from './posthog'
import { watchInstallPrompt } from './pwa/installPrompt'
import { reloadOnNewRelease } from './pwa/reloadOnNewRelease'
import App from './App.jsx'
import { normalizePath } from './pageMeta'

// Before first render so the SDK is armed for any error the app throws on mount.
// No-op unless VITE_SENTRY_DSN is set at build time.
initSentry()

// Product analytics — no-op unless VITE_POSTHOG_KEY is set.
initPostHog()

reloadOnNewRelease()
watchInstallPrompt()

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Public pages arrive with their HTML already written (vite-plugins/prerender.ts).
// Take it over, unless it was written for another address (the 404 page).
if (root.dataset.page === normalizePath(window.location.pathname)) {
  hydrateRoot(root, app, {
    // A small difference (a browser extension, last year's date) is not an error:
    // React renders that part again.
    onRecoverableError: (error) => console.warn(error),
  })
} else {
  createRoot(root).render(app)
}
