import { type ReactNode, useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import type { Auth } from '../types'
import AppFooter from './AppFooter'
import AppSidebar from './AppSidebar'
import BottomNav from './phone/BottomNav'

interface Props {
  auth: Auth
  /** Saved calculations, shown inside the desktop sidebar (calculator page only). */
  sidebar?: ReactNode
  /** Off inside a calculator, where the phone header has a way back instead. */
  bottomNav?: boolean
  children: ReactNode
}

// The in-app layout shell, used by every /app page: the shared AppSidebar from
// `lg` up with the footer, the BottomNav below it, and the page content.

export default function AppShell({ auth, sidebar = null, bottomNav = true, children }: Props) {
  const { pathname } = useLocation()
  const arrivedBy = useNavigationType()

  // A new screen starts at the top. Going back keeps the browser's position.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs again for every new path
  useEffect(() => {
    if (arrivedBy !== 'POP') document.documentElement.scrollTop = 0
  }, [pathname, arrivedBy])

  return (
    <div className="min-h-screen flex">
      {/* Pinned full-height so it stays while content scrolls */}
      <div className="hidden lg:block sticky top-0 h-screen self-start">
        <AppSidebar auth={auth}>{sidebar}</AppSidebar>
      </div>

      {/* `clip`, not `hidden`: hidden would stop sticky headers from sticking. */}
      <div
        className={`app-screen flex-1 min-w-0 flex flex-col bg-gray-100 min-h-screen overflow-x-clip lg:pb-0 ${bottomNav ? 'pb-[calc(4rem+env(safe-area-inset-bottom))]' : 'pb-[env(safe-area-inset-bottom)]'}`}
      >
        {/* A calculator slides in over the start screen; tabs only fade. */}
        <div
          key={pathname}
          className={`flex-1 flex flex-col ${bottomNav ? 'screen-fade' : 'screen-push'}`}
        >
          {children}
        </div>
        {/* Phones have these links on the "You" tab. */}
        <div className="hidden lg:block">
          <AppFooter />
        </div>
      </div>

      {bottomNav && <BottomNav />}
    </div>
  )
}
