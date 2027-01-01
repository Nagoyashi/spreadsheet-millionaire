import { Calculator, CalendarCheck, CircleUser } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { useLiveTrackers } from '../../trackers'

// The main navigation on phones, in place of the desktop sidebar.
// AppShell leaves it out inside a calculator, which has its own way back.
export default function BottomNav() {
  const { pathname } = useLocation()
  const trackers = useLiveTrackers()
  const [firstTracker] = trackers

  const tabs = [
    { to: '/app', label: 'Calculate', Icon: Calculator, active: pathname === '/app' },
    {
      to: '/app/this-month',
      label: 'This month',
      Icon: CalendarCheck,
      active: pathname === '/app/this-month',
    },
    ...(firstTracker
      ? [
          {
            to: firstTracker.to,
            label: firstTracker.label,
            Icon: firstTracker.Icon,
            active: trackers.some((t) => pathname.startsWith(t.to)),
          },
        ]
      : []),
    { to: '/app/you', label: 'You', Icon: CircleUser, active: pathname === '/app/you' },
  ]

  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/90 backdrop-blur-xl border-t border-gray-200/70 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-16 px-2 max-w-xl mx-auto flex items-center">
        {tabs.map(({ to, label, Icon, active }) => (
          <Link
            key={to}
            to={to}
            // Tapping the open tab again goes back to its top, as in other apps.
            onClick={() => active && window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-current={active ? 'page' : undefined}
            className={`pressable flex-1 min-w-0 h-full flex flex-col items-center justify-center gap-1 text-[11px] leading-none font-semibold ${active ? 'text-blue-700' : 'text-gray-500'}`}
          >
            <span
              className={`w-15 h-8 rounded-full flex items-center justify-center transition-colors ${active ? 'bg-blue-100' : ''}`}
            >
              <Icon className="w-6 h-6" strokeWidth={active ? 2.4 : 2} />
            </span>
            <span className="max-w-full truncate px-1">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
