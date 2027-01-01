import { withPostHog } from '../posthog'

// Central activation-funnel instrumentation (#177). Every funnel event is a named
// helper here so call sites stay declarative and the event names + payload shapes
// live in one place. All helpers no-op without VITE_POSTHOG_KEY (withPostHog
// never runs its callback), so callers need no guard.
// Payloads carry only non-PII dimensions (invariant 8): calc_type, tracker,
// source — never an email or a financial value.
//
// The funnel: calculator_used → account_created → tracker_first_entry →
// upgrade_viewed → upgrade_clicked.
//
// Nothing here may write to cookies, localStorage or sessionStorage: analytics
// storage needs the visitor's consent (§ 25 TDDDG), and the privacy page says
// there is none. See DECISIONS.md § "Analytics store nothing on the device".

function capture(event, props) {
  withPostHog((posthog) =>
    props === undefined ? posthog.capture(event) : posthog.capture(event, props)
  )
}

export const analytics = {
  // Tie pre-signup anonymous events to the account once it exists, so the funnel
  // connects calculator_used → account_created for one person. id only — no email
  // is ever sent to PostHog.
  identify: (userId) => {
    if (userId != null) withPostHog((posthog) => posthog.identify(String(userId)))
  },
  reset: () => {
    withPostHog((posthog) => posthog.reset())
  },

  calculatorUsed: (calcType) => capture('calculator_used', { calc_type: calcType }),
  accountCreated: () => capture('account_created'),
  // Callers fire this only when the tracker was empty before the add.
  trackerFirstEntry: (tracker) => capture('tracker_first_entry', { tracker }),
  // result: the layout that was recognised, or why reading failed. Never the
  // file's name, its contents or any amount.
  spreadsheetOpened: (result) => capture('spreadsheet_opened', { result }),
  upgradeViewed: (source) => capture('upgrade_viewed', { source }),
  upgradeClicked: (source) => capture('upgrade_clicked', { source }),
}
