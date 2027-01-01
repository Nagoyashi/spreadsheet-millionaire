import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import InstallHint from './InstallHint'
import { watchInstallPrompt } from './installPrompt'

function device({ phone = true, installed = false, iphone = false } = {}) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('standalone') ? installed : phone,
  }))
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(iphone ? 'iPhone' : 'Android')
}

function offerInstall() {
  const prompt = vi.fn().mockResolvedValue({ outcome: 'accepted' })
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
  act(() => void window.dispatchEvent(event))
  return prompt
}

watchInstallPrompt()
beforeEach(() => localStorage.clear())
afterEach(() => {
  act(() => void window.dispatchEvent(new Event('appinstalled')))
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('opens the browser install dialog on Android, once', () => {
  device()
  const { container } = render(<InstallHint />)
  expect(container).toBeEmptyDOMElement()
  const prompt = offerInstall()
  fireEvent.click(screen.getByText('Install'))
  expect(prompt).toHaveBeenCalledOnce()
  expect(container).toBeEmptyDOMElement()
})

it('explains the manual steps on iPhone and stays away once dismissed', () => {
  device({ iphone: true })
  const { container, unmount } = render(<InstallHint />)
  expect(container).toHaveTextContent('Add to Home Screen')
  fireEvent.click(screen.getByLabelText('Dismiss'))
  expect(container).toBeEmptyDOMElement()
  unmount()
  expect(render(<InstallHint />).container).toBeEmptyDOMElement()
})

it.each([
  ['in the installed app', { iphone: true, installed: true }],
  ['on larger screens', { iphone: true, phone: false }],
])('shows nothing %s', (_where, setup) => {
  device(setup)
  expect(render(<InstallHint />).container).toBeEmptyDOMElement()
})
