import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePublishedCalculators } from '../../calculators/usePublished'
import { useFavourites } from '../../hooks/useFavourites'
import InstallHint from '../../pwa/InstallHint'
import { getLastCalculator } from '../../storage/lastCalculator'
import { useVisibleUpcoming } from '../../trackers'
import type { Auth } from '../../types'
import CalculatorTile, { type TileCalculator } from './CalculatorTile'
import HomeHero from './HomeHero'

const FIRST_SUGGESTION = 'compound'

// The start screen on phones: one suggestion on top, then every calculator as
// an icon. Starred ones come first.
export default function PhoneHome({ auth }: { auth: Auth }) {
  const { favourites, toggle } = useFavourites(auth) as {
    favourites: string[]
    toggle: (type: string) => void
  }
  const { publishedCalculators } = usePublishedCalculators() as {
    publishedCalculators: TileCalculator[]
  }
  const upcoming = useVisibleUpcoming()

  const isStarred = (c: TileCalculator) => favourites.includes(c.type)
  const shown = [
    ...publishedCalculators.filter(isStarred),
    ...publishedCalculators.filter((c) => !isStarred(c)),
  ]
  const [lastType] = useState(getLastCalculator)
  const last = publishedCalculators.find((c) => c.type === lastType)
  const first =
    publishedCalculators.find((c) => c.type === FIRST_SUGGESTION) ?? publishedCalculators[0]

  return (
    <>
      {last ? (
        <HomeHero
          calculator={last}
          lead="You last looked at"
          question={last.question}
          action="Continue"
        />
      ) : (
        first && (
          <HomeHero
            calculator={first}
            lead="A good place to start"
            question={
              first.type === FIRST_SUGGESTION
                ? 'What could $500\u00a0a\u00a0month become?'
                : first.question
            }
            action="Try it"
          />
        )
      )}

      <main className="w-full max-w-3xl mx-auto px-4 pt-5 pb-6">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">Calculators</h1>
        <div className="mt-3 mb-6 grid grid-cols-3 sm:grid-cols-4 gap-x-3 gap-y-4">
          {shown.map((calculator) => (
            <CalculatorTile
              key={calculator.type}
              calculator={calculator}
              starred={isStarred(calculator)}
              onStar={auth.isAuthenticated ? () => toggle(calculator.type) : undefined}
            />
          ))}
        </div>

        <InstallHint />

        {upcoming.length > 0 && (
          <section>
            <h2 className="text-xl font-bold tracking-tight text-gray-900">Coming soon</h2>
            <div className="mt-3 bg-white rounded-2xl divide-y divide-gray-100">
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
