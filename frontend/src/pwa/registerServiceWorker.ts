// Registers the offline support (sw.ts). Production builds only: the dev server
// has no worker, and a cached one would get in the way there.
let started = false

export function registerServiceWorker() {
  if (started || !import.meta.env.PROD || !('serviceWorker' in navigator)) return
  started = true
  const register = () => {
    // Private windows and some in-app browsers refuse. The site works without it.
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }
  // After the page itself has loaded, so the download never competes with it.
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
