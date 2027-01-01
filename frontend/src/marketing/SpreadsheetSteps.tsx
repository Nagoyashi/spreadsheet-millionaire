import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { accounts, addedUp, euros, netWorth } from './exampleSheet'

// How opening your own spreadsheet works. Every sentence has to match what
// src/spreadsheet/ really does (DECISIONS.md § "Net worth from a spreadsheet").
// The drawings use the same example sheet as the picture at the top of the page.

const SOURCES = [
  { kind: 'XLSX', name: 'My finances.xlsx' },
  { kind: 'CSV', name: 'accounts.csv' },
  { kind: 'A1', name: 'Cells from Google Sheets' },
]

const owned = accounts.filter((a) => !a.isDebt).sort((a, b) => b.latest - a.latest)
const largest = owned[0]?.latest ?? 1

function OpenDrawing() {
  return (
    <div className="space-y-2">
      {SOURCES.map(({ kind, name }, i) => (
        <div
          key={kind}
          className={`flex items-center gap-3 h-11 px-3 bg-white text-[13px] font-medium text-gray-800 ${
            i === 0 ? 'outline-2 outline-green-700' : 'border border-gray-200'
          }`}
        >
          <span className="w-11 py-0.5 text-center text-[11px] font-bold text-white bg-green-700 rounded-sm">
            {kind}
          </span>
          {name}
        </div>
      ))}
    </div>
  )
}

function CheckDrawing() {
  const line = 'flex items-center justify-between h-11 px-3 text-[13px]'
  return (
    <div className="border border-gray-200 bg-white tabular-nums">
      <p className={`${line} text-gray-600`}>
        Net worth in your sheet
        <b className="text-gray-900">{euros(netWorth.at(-1) ?? 0)}</b>
      </p>
      <p className={`${line} border-t border-gray-200 text-gray-600`}>
        {accounts.length} accounts added up
        <b className="text-gray-900">{euros(addedUp)}</b>
      </p>
      <p
        className={`${line} border-t border-gray-200 justify-start gap-2 bg-green-50 font-semibold text-green-800`}
      >
        <Check className="w-4 h-4" strokeWidth={3} /> They match
      </p>
    </div>
  )
}

function StandingDrawing() {
  return (
    <div className="space-y-2">
      {owned.map(({ name, latest }) => (
        <div key={name} className="grid grid-cols-[7.5rem_1fr] items-center text-[13px]">
          <span className="text-gray-600">{name}</span>
          <span
            className="h-5 bg-green-700"
            style={{ width: `${Math.max(2, (latest / largest) * 100)}%` }}
          />
        </div>
      ))}
    </div>
  )
}

const STEPS: { title: string; body: string; drawing: ReactNode }[] = [
  {
    title: 'Open your file',
    body: 'Excel or CSV, or paste the cells from Google Sheets. English and German sheets both work.',
    drawing: <OpenDrawing />,
  },
  {
    title: 'Check what it read',
    body: 'It finds your accounts and compares its result with the total in your sheet, so you can see whether they agree.',
    drawing: <CheckDrawing />,
  },
  {
    title: 'See where you stand',
    body: 'Your net worth and where it sits. If your sheet has dates, also how it changed over time.',
    drawing: <StandingDrawing />,
  },
]

export default function SpreadsheetSteps() {
  return (
    <section className="bg-gray-50 border-y border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-[88px]">
        <div className="mb-10 max-w-[620px]">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-gray-900">
            Nothing to type in one by one
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-600">
            Keep tracking the way you do now. When the numbers change, open the file again.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
          {STEPS.map(({ title, body, drawing }) => (
            <li key={title}>
              <div aria-hidden="true" className="md:h-36 flex flex-col justify-center">
                {drawing}
              </div>
              <h3 className="mt-5 text-lg font-bold text-gray-900">{title}</h3>
              <p className="mt-1.5 text-[15px] text-gray-600 leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
