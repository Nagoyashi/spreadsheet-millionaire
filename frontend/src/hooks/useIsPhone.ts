import { useSyncExternalStore } from 'react'

// True below Tailwind's `lg`, the width where AppShell swaps the sidebar for the
// bottom bar. Use it only where the phone layout needs different markup; plain
// `lg:` classes are enough for everything else.
const QUERY = '(max-width: 1023.98px)'

const media = () => (typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null)

function subscribe(onChange: () => void) {
  const query = media()
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

export const isPhone = () => media()?.matches ?? false

export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribe, isPhone, () => false) // prerendered HTML is the desktop layout
}
