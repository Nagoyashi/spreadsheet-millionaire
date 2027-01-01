import { EXAMPLE_SHEET } from '../spreadsheet/example'
import { CURRENCIES } from '../spreadsheet/types'
import { fmt } from '../utils/format'

// The main picture of the homepage: a spreadsheet and what the app makes of it.
// Both halves use the example sheet that visitors can open in the app, so the
// picture shows a result they really get.

const MONTHS_SHOWN = 3
const WIDE_ONLY = 'max-[379px]:hidden' // very small phones show two months
const CHART = { width: 320, height: 96, padding: 10 }

const rows = EXAMPLE_SHEET.split('\n').map((line) => line.split('\t'))
const months = rows[0]?.slice(1) ?? []
const accounts = rows
  .filter(([name, value]) => name && value && name !== 'Net worth')
  .map(([name]) => name)
const cellsOf = (name?: string) => rows.find(([label]) => label === name)?.slice(1) ?? []
const history = cellsOf('Net worth').map((cell) => Number(cell.replace(/,/g, '')))

const first = history[0] ?? 0
const latest = history.at(-1) ?? 0
const money = (n: number) => fmt(n, { compact: false, currency: CURRENCIES.EUR })

function chartPoints() {
  const low = Math.min(...history)
  const span = Math.max(...history) - low
  const { width, height, padding } = CHART
  return history.map((value, i) => ({
    x: Math.round(padding + (i / (history.length - 1)) * (width - 2 * padding)),
    y: Math.round(height - padding - ((value - low) / span) * (height - 2 * padding)),
  }))
}

const points = chartPoints()
const line = `M${points.map(({ x, y }) => `${x} ${y}`).join('L')}`
const end = points.at(-1) ?? { x: 0, y: 0 }

function Sheet() {
  const cell = 'border-b border-r border-gray-200 px-2 sm:px-3 h-8'
  const head = `${cell} bg-gray-100 text-gray-500 font-normal text-center h-7`
  return (
    <div className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
      <div className="h-9 flex items-center bg-green-700 px-3 text-[13px] font-semibold text-white">
        My finances.xlsx
      </div>
      <table className="w-full border-collapse text-[12px] sm:text-[13px] tabular-nums text-gray-800">
        <tbody>
          <tr>
            {['', 'A', ...months.slice(-MONTHS_SHOWN).map((_, i) => 'BCD'[i])].map((letter) => (
              <td key={letter} className={`${head} ${letter === 'D' ? WIDE_ONLY : ''}`}>
                {letter}
              </td>
            ))}
          </tr>
          {['', ...accounts].map((name, i) => {
            const values = name ? cellsOf(name) : months
            return (
              <tr key={name} className={name === '' ? 'font-semibold' : undefined}>
                <td className={`${head} w-7`}>{i + 1}</td>
                <td className={`${cell} whitespace-nowrap`}>{name}</td>
                {values.slice(-MONTHS_SHOWN).map((value, column) => (
                  <td
                    key={value}
                    className={`${cell} text-right whitespace-nowrap ${column === 0 ? WIDE_ONLY : ''}`}
                  >
                    {name ? value : value.split(' ')[0]}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Result() {
  return (
    <div className="rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 p-5 text-white shadow-[0_24px_48px_-16px_rgba(49,46,129,0.55)]">
      <p className="text-sm text-blue-100">Net worth</p>
      <p className="mt-0.5 text-4xl font-bold tracking-[-0.02em]">{money(latest)}</p>
      <p className="mt-1 text-sm text-blue-100">
        +{money(latest - first)} since {months[0]}
      </p>
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        className="mt-3 block w-full"
        aria-hidden="true"
      >
        <path
          d={`${line}V${CHART.height}H${points[0]?.x}Z`}
          fill="white"
          fillOpacity={0.18}
          className="chart-fade"
        />
        <path
          d={line}
          pathLength={1}
          fill="none"
          stroke="white"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="chart-draw"
        />
        <circle cx={end.x} cy={end.y} r={7} fill="white" className="chart-fade" />
      </svg>
    </div>
  )
}

export default function SpreadsheetPicture() {
  return (
    <figure>
      <div
        role="img"
        aria-label={`A spreadsheet with account balances per month, and the result in the app: a net worth of ${money(latest)} with a chart.`}
      >
        <div className="sm:mr-16">
          <Sheet />
        </div>
        <div className="relative -mt-1.5 ml-10 sm:-mt-8 sm:ml-40">
          <Result />
        </div>
      </div>
      <figcaption className="mt-3 text-right text-xs text-gray-500">Example numbers</figcaption>
    </figure>
  )
}
