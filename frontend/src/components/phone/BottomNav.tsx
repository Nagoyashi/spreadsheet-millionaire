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
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-16 px-2 max-w-xl mx-auto flex items-center gap-1">
        {tabs.map(({ to, label, Icon, active }) => (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`flex-1 min-w-0 h-13 flex flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600'}`}
          >
            <Icon className="w-5 h-5" />
            <span className="max-w-full truncate px-1">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
