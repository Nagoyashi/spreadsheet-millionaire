import { ArrowRight, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePublishedCalculators } from '../../calculators/usePublished'
import { useFavourites } from '../../hooks/useFavourites'
import InstallHint from '../../pwa/InstallHint'
import { getLastCalculator } from '../../storage/lastCalculator'
import { useVisibleUpcoming } from '../../trackers'
import type { Auth } from '../../types'
import CalculatorTile, { type TileCalculator } from './CalculatorTile'
import PhoneTopBar from './PhoneTopBar'

const ALL = 'All'
const FAVOURITES = 'Favourites'
const FIRST_SUGGESTION = 'compound'

type Calculator = TileCalculator & { category: string }

// The start screen on phones: one suggestion, then every calculator as a tile
// that asks the question it answers.
export default function PhoneHome({ auth }: { auth: Auth }) {
  const [filter, setFilter] = useState(ALL)
  const { favourites, toggle } = useFavourites(auth) as {
    favourites: string[]
    toggle: (type: string) => void
  }
  const { publishedCalculators, categories } = usePublishedCalculators() as {
    publishedCalculators: Calculator[]
    categories: string[]
  }
  const upcoming = useVisibleUpcoming()

  const filters = [
    ALL,
    ...(auth.isAuthenticated ? [FAVOURITES] : []),
    ...categories.filter((c) => c !== ALL),
  ]
  const shown = publishedCalculators.filter(
    (c) =>
      filter === ALL ||
      (filter === FAVOURITES ? favourites.includes(c.type) : c.category === filter)
  )
  const [lastType] = useState(getLastCalculator)
  const last = publishedCalculators.find((c) => c.type === lastType)
  const suggested = last ?? publishedCalculators.find((c) => c.type === FIRST_SUGGESTION)

  return (
    <>
      <PhoneTopBar />
      <main className="w-full max-w-3xl mx-auto p-4">
        <InstallHint />
        <h1 className="text-2xl font-bold text-gray-800">Financial Calculators</h1>

        {suggested && (
          <Link
            to={`/app/calculator/${suggested.type}`}
            className="mt-3 flex items-center gap-4 rounded-xl p-5 text-white bg-linear-to-r from-indigo-600 to-purple-600"
          >
            <span className="flex-1">
              <span className="block text-sm text-indigo-100">
                {last ? `You last opened ${last.label}` : 'A good place to start'}
              </span>
              <span className="block mt-1 text-xl leading-7 font-bold">
                {last ? last.question : 'What could $500 a month become?'}
              </span>
            </span>
            <span className="w-11 h-11 shrink-0 rounded-full bg-white text-indigo-700 flex items-center justify-center">
              <ArrowRight className="w-5 h-5" />
            </span>
          </Link>
        )}

        <div
          role="group"
          aria-label="Filter calculators"
          className="-mx-4 px-4 py-4 flex gap-2 overflow-x-auto [scrollbar-width:none]"
        >
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={`shrink-0 min-h-11 px-4 rounded-full text-sm font-medium ${filter === name ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
              {name}
            </button>
          ))}
        </div>

        {shown.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {shown.map((calculator) => (
              <CalculatorTile
                key={calculator.type}
                calculator={calculator}
                starred={favourites.includes(calculator.type)}
                onStar={auth.isAuthenticated ? () => toggle(calculator.type) : undefined}
              />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-base text-gray-600">
            Tap the star on a calculator to keep it here.
          </p>
        )}

        {filter === ALL && upcoming.length > 0 && (
          <section className="mt-6">
            <h2 className="text-base font-bold text-gray-800">Coming soon</h2>
            <div className="mt-2 bg-white rounded-xl shadow-sm divide-y divide-gray-100">
              {upcoming.map(({ slug, label, Icon }) => (
                <Link
                  key={slug}
                  to={`/app/coming-soon/${slug}`}
                  className="min-h-14 px-4 flex items-center gap-3 text-base text-gray-700"
                >
                  <Icon className="w-5 h-5 text-gray-400" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  )
}
