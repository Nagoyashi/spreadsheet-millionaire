import { Link } from 'react-router'
import { usePublishedCalculators } from '../calculators/usePublished'
import { useLiveTrackers } from '../trackers'
import CalculatorTile from '../components/phone/CalculatorTile'
import TilePicture from '../components/TilePicture'
import { INCOME_EXPENSES, NET_WORTH } from './art'

// Every published calculator as the picture tile the app uses on phones, driven by
// the runtime published set and the registry, so publishing one in /admin adds it
// here. Each tile opens the calculator directly: no account stands in between.
// Below them, the live trackers from the same publish state (trackers.js, #287).

const TRACKER_PICTURES = {
  'net-worth': { art: NET_WORTH, gradient: 'from-indigo-500 to-purple-600' },
  'income-expenses': { art: INCOME_EXPENSES, gradient: 'from-teal-500 to-emerald-600' },
}

function TrackerCard({ slug, to, title, description }) {
  const { art, gradient } = TRACKER_PICTURES[slug] ?? { gradient: 'from-gray-500 to-gray-600' }
  return (
    <Link
      to={to}
      className="flex overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100 hover:shadow-md transition"
    >
      <span className={`flex items-center w-28 sm:w-36 flex-none p-3 bg-linear-to-r ${gradient}`}>
        <TilePicture art={art} />
      </span>
      <span className="p-4">
        <span className="block text-xs font-semibold text-gray-500">Tracker · Live</span>
        <span className="block mt-0.5 text-[15px] font-semibold text-gray-800">{title}</span>
        <span className="block mt-1 text-[13px] text-gray-500 leading-normal">{description}</span>
      </span>
    </Link>
  )
}

export default function CalculatorShowcase() {
  const { publishedCalculators } = usePublishedCalculators()
  const liveTrackers = useLiveTrackers()
  return (
    <section id="calculators">
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-[88px]">
        <div className="mb-10 max-w-[620px]">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-gray-900">
            Start with the question you're asking
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-600">
            Every calculator is free and needs no account. Pick one and use your own numbers.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {publishedCalculators.map((calculator) => (
            <CalculatorTile key={calculator.type} calculator={calculator} />
          ))}
        </div>

        {liveTrackers.length > 0 && (
          <div className="mt-3 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
            {liveTrackers.map((t) => (
              <TrackerCard key={t.slug} {...t} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
