import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { WifiOff } from 'lucide-react'
import { registerServiceWorker } from './registerServiceWorker'
import { useOnline } from './useOnline'

// Offline support for everything under /app: starts the service worker on the first
// visit there (marketing visitors don't download it) and says when there is no
// connection. Mounted once in App.jsx, inside the router.
export default function AppSupport() {
  const inApp = useLocation().pathname.startsWith('/app')
  const online = useOnline()

  useEffect(() => {
    if (inApp) registerServiceWorker()
  }, [inApp])

  if (!inApp || online) return null
  return (
    <div
      role="status"
      // Floats clear of the bottom navigation bar on phones.
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-6 z-50 mx-auto flex w-fit items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
      You're offline. You can calculate, but not save.
    </div>
  )
}
