import { useSyncExternalStore } from 'react'

// Chrome and other Chromium browsers announce that the app can be installed with
// this event, often before React has rendered, so it is caught at startup and kept.
// It is not in TypeScript's DOM types. Safari has no such event.
interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let pending: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setPending(event: InstallPromptEvent | null) {
  pending = event
  for (const notify of listeners) notify()
}

export function watchInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // InstallHint offers it instead of the browser's own bar
    setPending(event as InstallPromptEvent)
  })
  window.addEventListener('appinstalled', () => setPending(null))
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => {
    listeners.delete(onChange)
  }
}

// The browser's install dialog, or null while it can't be offered. An event can
// open the dialog only once, so it is used up by the call.
export function useInstallPrompt() {
  const event = useSyncExternalStore(
    subscribe,
    () => pending,
    () => null
  )
  if (!event) return null
  return () => {
    setPending(null)
    return event.prompt()
  }
}
