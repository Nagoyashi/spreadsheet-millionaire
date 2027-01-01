import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { initSentry } from './sentry'
import { initPostHog } from './posthog'
import { watchInstallPrompt } from './pwa/installPrompt'
import { reloadOnNewRelease } from './pwa/reloadOnNewRelease'
import App from './App.jsx'

// Before first render so the SDK is armed for any error the app throws on mount.
// No-op unless VITE_SENTRY_DSN is set at build time.
initSentry()

// Product analytics — no-op unless VITE_POSTHOG_KEY is set.
initPostHog()

reloadOnNewRelease()
watchInstallPrompt()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
