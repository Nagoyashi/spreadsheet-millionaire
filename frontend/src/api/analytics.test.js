import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock the SDK wrapper so we can assert on capture()/identify() without a real
// PostHog client. __loaded=true simulates "a key was set and init ran"; the
// no-op-without-key gate itself is covered in posthog.test.js.
vi.mock('../posthog', () => ({
  posthog: {
    __loaded: true,
    capture: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
  },
}))

import { posthog } from '../posthog'
import { analytics } from './analytics'

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
})

describe('funnel events', () => {
  it('captures calculator_used with the calc type', () => {
    analytics.calculatorUsed('fire')
    expect(posthog.capture).toHaveBeenCalledWith('calculator_used', { calc_type: 'fire' })
  })

  it('captures account_created', () => {
    analytics.accountCreated()
    expect(posthog.capture).toHaveBeenCalledWith('account_created')
  })

  it('identifies with the user id as a string, never an email', () => {
    analytics.identify(42)
    expect(posthog.identify).toHaveBeenCalledWith('42')
  })

  it('ignores identify with no user id', () => {
    analytics.identify(null)
    expect(posthog.identify).not.toHaveBeenCalled()
  })

  it('captures the upgrade events with their source', () => {
    analytics.upgradeViewed('settings')
    analytics.upgradeClicked('settings')
    expect(posthog.capture).toHaveBeenCalledWith('upgrade_viewed', { source: 'settings' })
    expect(posthog.capture).toHaveBeenCalledWith('upgrade_clicked', { source: 'settings' })
  })
})

describe('trackerFirstEntry', () => {
  it('names the tracker', () => {
    analytics.trackerFirstEntry('net-worth')
    expect(posthog.capture).toHaveBeenCalledWith('tracker_first_entry', { tracker: 'net-worth' })
  })
})

// The privacy page promises this, and storing analytics data would need consent.
describe('device storage', () => {
  it('stays empty after every event', () => {
    analytics.identify(42)
    analytics.calculatorUsed('fire')
    analytics.accountCreated()
    analytics.trackerFirstEntry('net-worth')
    analytics.upgradeViewed('settings')
    analytics.upgradeClicked('settings')
    analytics.reset()
    expect(localStorage).toHaveLength(0)
    expect(sessionStorage).toHaveLength(0)
    expect(document.cookie).toBe('')
  })
})
