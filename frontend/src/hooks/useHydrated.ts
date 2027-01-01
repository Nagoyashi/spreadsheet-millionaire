import { useSyncExternalStore } from 'react'

const noSubscription = () => () => {}

// False while the HTML written at build time is being taken over, true from then
// on (and always in tests, in development and after a click). For parts that
// depend on the visitor's browser or today's date, which the build can't know.
export function useHydrated() {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}
