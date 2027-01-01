import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { computeFigures } from '../../spreadsheet/figures'
import type { Reading } from '../../spreadsheet/types'
import { CATEGORIES, CURRENCIES } from '../../spreadsheet/types'
import { fmt } from '../../utils/format'

const MAX_CHANGES = 6
const panel = 'bg-white rounded-lg shadow-md p-5 sm:p-6'

const monthYear = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })

export default function NetWorthResult({ reading }: { reading: Reading }) {
  const figures = computeFigures(reading)
  const currency = CURRENCIES[reading.currency]
  const money = (n: number) => fmt(n, { compact: false, currency })
  const change = (n: number) => `${n > 0 ? '+' : ''}${money(n)}`

  const { history, netWorth, confirmedBy, contradictedBy } = figures
  const first = history[0]
  const latest = history.at(-1)
  const previous = history.at(-2)
  const largest = Math.max(...figures.byCategory.map((c) => Math.abs(c.total)))

  return (
    <div className="space-y-6">
      <section className={panel} aria-label="Net worth">
        <p className="text-sm text-gray-500">
          {reading.layout === 'list' || !latest
            ? 'Net worth today'
            : `Net worth, ${monthYear(latest.date)}`}
        </p>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
          <p
            className={`text-4xl sm:text-5xl font-bold tracking-tight ${netWorth < 0 ? 'text-red-600' : 'text-gray-900'}`}
          >
            {money(netWorth)}
          </p>
          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-gray-500">You own</dt>
              <dd className="text-lg font-semibold text-gray-800">{money(figures.assets)}</dd>
            </div>
            <div>
              <dt className="text-gray-500">You owe</dt>
              <dd className="text-lg font-semibold text-gray-800">{money(figures.debts)}</dd>
            </div>
          </dl>
        </div>

        {previous ? (
          <>
            <p className="mt-2 text-gray-700">
              {change(netWorth - previous.netWorth)} since {monthYear(previous.date)}
              {first &&
                history.length > 2 &&
                `, ${change(netWorth - first.netWorth)} since ${monthYear(first.date)}`}
              .
            </p>
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={history} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={monthYear}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    minTickGap={32}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tickFormatter={(n: number) => fmt(n, { currency })}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    width={60}
                  />
                  <Tooltip
                    formatter={(n) => money(Number(n))}
                    labelFormatter={(d) => monthYear(String(d))}
                  />
                  <Line
                    dataKey="netWorth"
                    name="Net worth"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={history.length < 30 && { r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <p className="mt-2 text-gray-600">
            Your sheet has one set of balances. Add a column for each month and you'll see a trend
            here.
          </p>
        )}

        {confirmedBy && (
          <p className="mt-3 flex items-start gap-2 text-sm text-green-700">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            Matches the "{confirmedBy.name}" line in your own sheet.
          </p>
        )}
        {contradictedBy && (
          <p className="mt-3 flex items-start gap-2 text-sm text-amber-800">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            Your sheet says {money(contradictedBy.latest ?? 0)} under "{contradictedBy.name}". Check
            the accounts below.
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className={panel}>
          <h2 className="text-lg font-bold text-gray-800 mb-4">Where it is</h2>
          <ul className="space-y-3">
            {figures.byCategory.map(({ category, total }) => (
              <li key={category} className="text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-700">{CATEGORIES[category]}</span>
                  <span className="font-medium text-gray-800">{money(total)}</span>
                </div>
                <div
                  className={`mt-1 h-2 rounded-r ${category === 'debt' ? 'bg-red-500' : 'bg-blue-600'}`}
                  style={{ width: `${(Math.abs(total) / largest) * 100}%` }}
                />
              </li>
            ))}
          </ul>
        </section>

        {previous && figures.changes.length > 0 && (
          <section className={panel}>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              What changed since {monthYear(previous.date)}
            </h2>
            <ul className="divide-y divide-gray-100 text-sm">
              {figures.changes.slice(0, MAX_CHANGES).map((c) => (
                <li key={c.id} className="flex justify-between gap-3 py-2.5">
                  <span className="text-gray-700 break-words min-w-0">{c.name}</span>
                  <span className="font-medium text-gray-800">{change(c.change)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
