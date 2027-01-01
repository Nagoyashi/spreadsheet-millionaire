import { afterEach, expect, it, vi } from 'vitest'
import { reloadOnNewRelease } from './reloadOnNewRelease'

const reload = vi.fn()
reloadOnNewRelease(reload)
const fail = () => window.dispatchEvent(new Event('vite:preloadError'))

afterEach(() => {
  sessionStorage.clear()
  reload.mockClear()
  vi.restoreAllMocks()
})

it('reloads once for a missing page file, without looping', () => {
  fail()
  fail()
  expect(reload).toHaveBeenCalledOnce()
})

it('does not reload while offline', () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  fail()
  expect(reload).not.toHaveBeenCalled()
})
