import { useState } from 'react'
import { Share, Smartphone, X } from 'lucide-react'
import { INSTALL_HINT_DISMISSED_KEY } from '../constants'
import { useHydrated } from '../hooks/useHydrated'
import { useInstallPrompt } from './installPrompt'

// Tells phone visitors that the app can go on their home screen. Android gets a
// button; iPhones have no install API, so they get the two steps to do it by hand.
// Hidden in the installed app, on larger screens, and for good once dismissed.

const isPhone = () => window.matchMedia?.('(max-width: 640px) and (pointer: coarse)').matches
const isIphone = () => /iPhone|iPod/.test(navigator.userAgent)
const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

function wasDismissed() {
  try {
    return localStorage.getItem(INSTALL_HINT_DISMISSED_KEY) !== null
  } catch {
    return true // can't remember a dismissal, so don't nag on every visit
  }
}

export default function InstallHint() {
  return useHydrated() ? <Hint /> : null
}

function Hint() {
  const [hidden, setHidden] = useState(() => !isPhone() || isInstalled() || wasDismissed())
  const install = useInstallPrompt()

  if (hidden || (!install && !isIphone())) return null

  function dismiss() {
    setHidden(true)
    try {
      localStorage.setItem(INSTALL_HINT_DISMISSED_KEY, '1')
    } catch {
      // storage is full or blocked; it stays hidden until the next visit
    }
  }

  return (
    <div className="mb-5 flex items-center gap-3 rounded-lg border border-gray-200 bg-white py-1 pl-4 pr-1 text-sm text-gray-700">
      <Smartphone className="w-4 h-4 shrink-0 text-amber-600" />
      {install ? (
        <>
          <span className="flex-1">Use it like an app, even offline.</span>
          <button
            type="button"
            onClick={install}
            className="min-h-[44px] px-2 font-semibold text-blue-600"
          >
            Install
          </button>
        </>
      ) : (
        <span className="flex-1 py-2">
          Use it like an app: choose <Share aria-hidden className="inline w-4 h-4 -mt-1" /> Share,
          then “Add to Home Screen”.
        </span>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="flex min-h-[44px] min-w-[44px] items-center justify-center text-gray-400"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
