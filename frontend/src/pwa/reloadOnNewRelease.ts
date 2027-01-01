import { RELEASE_RELOAD_KEY } from '../constants'

const RETRY_AFTER_MS = 60_000

// A tab left open across a release still asks for the previous build's page files,
// which are gone. Loading the page again gets the current build. At most once a
// minute, so a file that is really missing can't cause a reload loop.
export function reloadOnNewRelease(reload = () => window.location.reload()) {
  window.addEventListener('vite:preloadError', () => {
    if (!navigator.onLine) return
    try {
      const last = Number(sessionStorage.getItem(RELEASE_RELOAD_KEY)) || 0
      if (Date.now() - last < RETRY_AFTER_MS) return
      sessionStorage.setItem(RELEASE_RELOAD_KEY, String(Date.now()))
    } catch {
      return // no storage means no loop protection, so leave it to ErrorBoundary
    }
    reload()
  })
}
