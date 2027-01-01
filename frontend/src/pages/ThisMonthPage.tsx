import { Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import AppShell from '../components/AppShell'
import PhoneTopBar from '../components/phone/PhoneTopBar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { loadSteps, storeSteps } from '../storage/monthSteps'
import { useLiveTrackers } from '../trackers'
import type { Auth } from '../types'

// A short monthly routine. Self-contained: to remove it, delete this page,
// storage/monthSteps.ts, its key in constants.js, the route and the tab.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const monthKey = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, '0')}`

export default function ThisMonthPage({ auth }: { auth: Auth }) {
  useDocumentTitle('This month — SpreadsheetMillionaire')
  const netWorth = useLiveTrackers().find((t) => t.slug === 'net-worth')
  const [done, setDone] = useState(loadSteps)

  const today = new Date()
  const year = today.getFullYear()
  const current = monthKey(year, today.getMonth())

  const steps = [
    ...(netWorth
      ? [
          {
            id: 'worth',
            title: 'Update your net worth',
            text: 'What you own, minus what you owe.',
            to: netWorth.to,
          },
        ]
      : []),
    {
      id: 'plan',
      title: 'Look at a saved calculation',
      text: 'Does it still match your life?',
      to: '/app/you',
    },
    {
      id: 'try',
      title: 'Try a what-if',
      text: 'Change one number and see what happens.',
      to: '/app',
    },
  ]

  const isDone = (key: string, id: string) => (done[key] ?? []).includes(id)
  const toggle = (id: string) => {
    const before = done[current] ?? []
    const next = {
      ...done,
      [current]: isDone(current, id) ? before.filter((s) => s !== id) : [...before, id],
    }
    setDone(next)
    storeSteps(next)
  }

  return (
    <AppShell auth={auth}>
      <PhoneTopBar title="This month" />
      <main className="w-full max-w-xl mx-auto px-4 pb-6 lg:p-6 space-y-4">
        <div>
          <h1 className="hidden lg:block mb-1 text-2xl font-bold text-gray-800">This month</h1>
          <p className="text-base text-gray-600">A short money check, once a month.</p>
        </div>

        <ol aria-label={`Months of ${year}`} className="grid grid-cols-6 gap-2">
          {MONTHS.map((label, month) => {
            const key = monthKey(year, month)
            const complete = steps.every((s) => isDone(key, s.id))
            return (
              <li
                key={key}
                aria-current={key === current ? 'date' : undefined}
                aria-label={complete ? `${label}, done` : label}
                className={`h-12 rounded-lg flex items-center justify-center text-sm font-semibold border-2 ${complete ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'} ${key === current ? 'border-blue-600' : 'border-transparent'}`}
              >
                {complete ? <Check className="w-5 h-5" /> : label}
              </li>
            )
          })}
        </ol>

        <ul className="bg-white rounded-2xl divide-y divide-gray-100">
          {steps.map(({ id, title, text, to }) => {
            const checked = isDone(current, id)
            return (
              <li key={id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(id)}
                  aria-label={`Done: ${title}`}
                  className="round-check my-5 ml-4 shrink-0"
                />
                <Link to={to} className="flex-1 min-h-18 px-4 flex items-center gap-3">
                  <span className="flex-1">
                    <span
                      className={`block text-base font-semibold ${checked ? 'text-gray-500 line-through' : 'text-gray-800'}`}
                    >
                      {title}
                    </span>
                    <span className="block text-sm text-gray-500">{text}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </Link>
              </li>
            )
          })}
        </ul>
      </main>
    </AppShell>
  )
}
