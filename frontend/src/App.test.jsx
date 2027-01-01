import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'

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
    mockBackend({ published: ['fire', 'net-worth'] })
    await renderAt('/app/net-worth')
    await vi.waitFor(() => expect(window.location.pathname).toBe('/login'))
  })

  it('does not send a visitor to login when the session check got no answer', async () => {
    mockBackend({ published: ['net-worth'] })
    const answer = fetch.getMockImplementation()
    fetch.mockImplementation(async (url) => {
      if (url.endsWith('/auth/status')) throw new TypeError('offline')
      return answer(url)
    })
    await renderAt('/app/net-worth')
    expect(await screen.findByText('This page needs a connection')).toBeInTheDocument()

    // Once the connection is back, the session is checked again.
    fetch.mockImplementation(answer)
    window.dispatchEvent(new Event('online'))
    await vi.waitFor(() => expect(window.location.pathname).toBe('/login'))
  })

  it('turns visitors away from a calculator that was unpublished at runtime', async () => {
    mockBackend({ published: ['compound'] })
    await renderAt('/app/calculator/fire')
    await vi.waitFor(() => expect(window.location.pathname).toBe('/app'))
  })
})

describe('saving on a computer', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('keeps a named calculation in the browser without an account', async () => {
    mockBackend({ published: ['fire'] })
    await renderAt('/app/calculator/fire')
    const save = await screen.findByRole('button', { name: 'Save' }, { timeout: 5000 })
    await vi.waitFor(() => expect(save).toBeEnabled())
    fireEvent.click(save)
    fireEvent.change(screen.getByPlaceholderText('e.g. My FIRE plan'), {
      target: { value: 'Early plan' },
    })
    fireEvent.submit(screen.getByPlaceholderText('e.g. My FIRE plan'))

    expect(await screen.findByText('Saved on this device')).toBeInTheDocument()
    expect(screen.getByTitle('Click to deselect — start a fresh save')).toHaveTextContent(
      'Early plan'
    )
    expect(window.location.pathname).toBe('/app/calculator/fire')
    expect(fetch.mock.calls.every(([, init]) => init.method === 'GET')).toBe(true)
  })

  it('points a signed-in visitor to calculations saved without the account', async () => {
    const { createPlan } = await import('./storage/devicePlans')
    createPlan('Early plan', 'fire', {})
    mockBackend({
      published: ['fire'],
      status: { logged_in: true, user: { id: 1, email: 'a@example.com' } },
    })
    await renderAt('/app/calculator/fire')
    const link = await screen.findByRole('link', { name: /1 saved on this device/ })
    expect(link).toHaveAttribute('href', '/app/you')
  })
})

describe('on a phone', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('lets a guest save a calculation on the device and open it again', async () => {
    mockBackend({ published: ['compound'] })
    await renderAt('/app/calculator/compound')
    const rate = await screen.findByRole('slider', { name: 'Yearly return' }, { timeout: 5000 })
    fireEvent.change(rate, { target: { value: '5' } })
    const save = screen.getByRole('button', { name: 'Save' })
    await vi.waitFor(() => expect(save).toBeEnabled())
    fireEvent.click(save)
    fireEvent.click(await screen.findByRole('link', { name: 'View' }))
    fireEvent.click(await screen.findByRole('link', { name: /Compound Interest, \d/ }))
    await vi.waitFor(() =>
      expect(screen.getByRole('slider', { name: 'Yearly return' })).toHaveValue('5')
    )
    expect(window.location.pathname).toBe('/app/calculator/compound')
  })

  it('offers only published trackers in the bottom bar', async () => {
    mockBackend({ published: ['compound'] })
    await renderAt('/app')
    const bar = await screen.findByRole('navigation', { name: 'Main' })
    await vi.waitFor(() => expect(bar).not.toHaveTextContent('Net Worth'))
    expect(bar).toHaveTextContent('Calculate')
  })
})
