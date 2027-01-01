import { NavLink } from 'react-router'
import { useLiveTrackers } from '../../trackers'

// Top of the tracker pages on phones. The bottom bar has one tab for all
// trackers, so this is where a person switches between them.
export default function TrackerTopBar() {
  const trackers = useLiveTrackers()
  return (
    <>
      <div className="lg:hidden pt-[env(safe-area-inset-top)]" />
      {trackers.length > 1 && (
        <nav aria-label="Trackers" className="lg:hidden px-4 pt-4">
          <div className="flex gap-1 p-1 rounded-xl bg-gray-200">
            {trackers.map(({ slug, label, to }) => (
              <NavLink
                key={slug}
                to={to}
                className={({ isActive }) =>
                  `flex-1 min-h-11 flex items-center justify-center rounded-lg text-sm font-semibold ${isActive ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  )
}
