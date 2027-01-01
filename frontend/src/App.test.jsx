import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

// Routing + startup behaviour of the app shell: public pages must not wait for
// the backend; session-dependent routes must.

const json = (body) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })

function mockBackend({ status = { logged_in: false }, published } = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      if (url.endsWith('/auth/status')) return json(status)
      if (url.endsWith('/csrf-token')) return json({ csrf_token: 't' })
      if (url.endsWith('/published')) return json({ published })
      return json({ calculators: [] })
    })
  )
}

const pendingBackend = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => {}))
  )

async function renderAt(path) {
  window.history.pushState({}, '', path)
  const { default: App } = await import('./App')
  render(<App />)
}

describe('App startup', () => {
  // usePublished keeps module-level state, so each test gets fresh modules.
  beforeEach(() => vi.resetModules())
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('renders the landing page while the backend has not answered', async () => {
    pendingBackend()
    await renderAt('/')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('opens a calculator while the backend has not answered, with Save disabled', async () => {
    pendingBackend()
    await renderAt('/app/calculator/fire')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'FIRE Calculator' }, { timeout: 5000 })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled()
  })

  it('holds session routes until the session is known', async () => {
    pendingBackend()
    await renderAt('/app/net-worth')
    expect(await screen.findByRole('status')).toHaveTextContent('Loading')
    expect(window.location.pathname).toBe('/app/net-worth')
  })

  it('sends a guest from a published tracker to the login page', async () => {
    mockBackend({ published: ['fire', 'income-expenses'] })
    await renderAt('/app/income-expenses')
    await vi.waitFor(() => expect(window.location.pathname).toBe('/login'))
  })

  it('lets a guest open net worth from their own spreadsheet', async () => {
    mockBackend({ published: ['fire', 'net-worth'] })
    await renderAt('/app/net-worth')
    expect(
      await screen.findByText('Open my spreadsheet', {}, { timeout: 5000 })
    ).toBeInTheDocument()
    expect(window.location.pathname).toBe('/app/net-worth')
  })

  it('keeps the spreadsheet page behind the publish state', async () => {
    mockBackend({ published: ['fire'] })
    await renderAt('/app/net-worth/spreadsheet')
    await vi.waitFor(() => expect(window.location.pathname).toBe('/app/coming-soon/net-worth'))
  })

  it('does not send a visitor to login when the session check got no answer', async () => {
    mockBackend({ published: ['income-expenses'] })
    const answer = fetch.getMockImplementation()
    fetch.mockImplementation(async (url) => {
      if (url.endsWith('/auth/status')) throw new TypeError('offline')
      return answer(url)
    })
    await renderAt('/app/income-expenses')
    expect(await screen.findByText('This page needs a connection')).toBeInTheDocument()

    // Once the connection is back, the session is checked again.
    fetch.mockImplementation(answer)
    window.dispatchEvent(new Event('online'))
    await vi.waitFor(() => expect(window.location.pathname).toBe('/login'))
  })

  it('opens the spreadsheet page without any answer about the session', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline')
      })
    )
    await renderAt('/app/net-worth/spreadsheet')
    expect(
      await screen.findByText('Open my spreadsheet', {}, { timeout: 5000 })
    ).toBeInTheDocument()
  })

  it('does not treat an unanswered session check as signed out on net worth', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline')
      })
    )
    await renderAt('/app/net-worth')
    expect(await screen.findByText('This page needs a connection')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open a spreadsheet' })).toBeInTheDocument()
  })

  it('turns visitors away from a calculator that was unpublished at runtime', async () => {
    mockBackend({ published: ['compound'] })
    await renderAt('/app/calculator/fire')
    await vi.waitFor(() => expect(window.location.pathname).toBe('/app'))
  })
})
