import type { PostHog } from 'posthog-js'
import { scrubUrls } from './utils/scrubUrls'

// Frontend product analytics — the activation funnel (#177). Key-gated exactly
// like Sentry: without VITE_POSTHOG_KEY, initPostHog() is a no-op and the SDK
// never loads or phones home, so dev, CI, and a fresh checkout run with analytics
// off. Only a build that inlines a real key activates it.
//
// Privacy posture (invariant 8; PostHog is EU-hosted and listed on the privacy
// page as a sub-processor):
//   - EU cloud host (eu.i.posthog.com) so event data stays in the EU.
//   - autocapture: false — we NEVER auto-record clicks or inputs. This is a
//     personal-finance app; autocapture would hoover financial values off the
//     page. Only the explicit funnel capture() calls in api/analytics.js go out.
//   - disable_session_recording: true — no Session Replay, ever (same reason).
//   - capture_pageview / capture_pageleave: false — no behavioural pageview
//     stream; the funnel is discrete named events, not page-by-page tracking.
//   - person_profiles: 'identified_only' — no profile for anonymous visitors; a
//     profile appears only after identify() on register/login.
//   - before_send strips query strings and reset tokens from the page URLs the
//     SDK attaches (a shared Sankey link carries financial values in its query).
//   - persistence: 'memory' — no cookie and no browser storage, so no consent
//     banner is needed (DECISIONS.md § "Analytics store nothing on the device").
//   - No PII in payloads (see api/analytics.js): events carry calc_type / tracker
//     / source, never an email or a financial input.
//
// The SDK is a large download, so it is its own chunk, fetched only when a key is
// set. withPostHog() runs callbacks in order once it has loaded; without a key
// (or if the download is blocked) they never run, so callers need no guard.

const KEY = import.meta.env.VITE_POSTHOG_KEY
const HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'

let client: Promise<PostHog> | null = null

export function initPostHog() {
  if (!KEY || client) return
  client = import('posthog-js').then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: HOST,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      // The site's CSP (vercel.json) allows sending events to PostHog but not
      // running scripts from it, so the SDK must not try to load add-on scripts.
      disable_external_dependency_loading: true,
      person_profiles: 'identified_only',
      persistence: 'memory',
      before_send: scrubUrls, // no query strings or reset tokens in captured URLs
    })
    return posthog
  })
  client.catch(() => {}) // ad blocker or offline — analytics is optional
}

export function withPostHog(fn: (posthog: PostHog) => void) {
  client?.then(fn).catch(() => {})
}
