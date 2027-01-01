import { addBreadcrumb, captureException, init, setUser } from '@sentry/react'
import { scrubUrls } from './utils/scrubUrls'

// Frontend error monitoring — the browser half of the Sentry wiring (backend is
// DECISIONS.md § "Error monitoring via Sentry (backend)"). DSN-gated: without
// VITE_SENTRY_DSN, initSentry() is a no-op and no third-party SDK ever phones
// home, so dev, CI, and a fresh checkout run with monitoring off. Only a build
// that inlines a real VITE_SENTRY_DSN activates it.
//
// Privacy posture (invariant 8; the privacy page lists Sentry as a diagnostics
// sub-processor):
//   - dataCollection: everything off. Since Sentry 11 an omitted field means
//     "collect", so each one is listed (it replaces sendDefaultPii: false). No
//     cookies, request headers, or inferred IP address are attached to events;
//     crash reports carry stack traces + browser metadata, not who you are.
//   - No Session Replay and no user-behaviour tracing: tracesSampleRate defaults
//     to 0 (errors only). These profile usage, which our "no behavioural
//     tracking" promise forbids — they stay off unless an operator opts in via
//     VITE_SENTRY_TRACES_SAMPLE_RATE, and even then only sample performance, not
//     record sessions.
// The Sentry static API (captureException, addBreadcrumb, setUser, …) is safe to
// call when init never ran — it no-ops without an active client — so callers
// need no DSN guard of their own.

const DSN = import.meta.env.VITE_SENTRY_DSN

export function initSentry() {
  if (!DSN) return
  init({
    dsn: DSN,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
    release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      stackFrameVariables: false,
    },
    // Page URLs are not covered by dataCollection, so strip their query strings
    // (shared Sankey links) and reset tokens here.
    beforeSend: (event) => ({
      ...event,
      request: scrubUrls(event.request),
      breadcrumbs: scrubUrls(event.breadcrumbs),
    }),
    tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE) || 0,
  })
}

// Only what the app uses — re-exporting the whole namespace would pull every
// Sentry feature (replay, feedback, …) into the main bundle.
export const Sentry = { addBreadcrumb, captureException, setUser }
