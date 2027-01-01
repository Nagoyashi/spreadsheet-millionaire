import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const posthog = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }))
vi.mock('posthog-js', () => ({ default: posthog }))

// The key is read at module load, so each test imports a fresh copy.
beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
})
afterEach(() => vi.unstubAllEnvs())

describe('initPostHog — key gate', () => {
  it('does not initialise PostHog or run callbacks without VITE_POSTHOG_KEY', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', '')
    const { initPostHog, withPostHog } = await import('./posthog')
    const fn = vi.fn()
    initPostHog()
    withPostHog(fn)
    await new Promise((r) => setTimeout(r))
    expect(posthog.init).not.toHaveBeenCalled()
    expect(fn).not.toHaveBeenCalled()
  })

  it('with a key, queues callbacks until the SDK has initialised, in order', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test')
    const { initPostHog, withPostHog } = await import('./posthog')
    const calls = []
    posthog.init.mockImplementation(() => calls.push('init'))
    initPostHog()
    withPostHog(() => calls.push('first'))
    withPostHog(() => calls.push('second'))
    await vi.waitFor(() => expect(calls).toEqual(['init', 'first', 'second']))
    expect(posthog.init.mock.calls[0][1]).toMatchObject({
      autocapture: false,
      disable_session_recording: true,
      persistence: 'memory',
    })
  })
})
