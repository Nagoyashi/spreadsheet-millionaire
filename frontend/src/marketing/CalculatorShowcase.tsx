import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { usePublishedCalculators } from '../calculators/usePublished'
import { useLiveTrackers } from '../trackers'
import { EXAMPLE_ANSWERS } from './exampleAnswers'

// Every published calculator as one row of a sheet: the question, and what the
// calculator answers with the numbers it starts with. Driven by the runtime
// published set and the registry, so publishing one in /admin adds it here. Each
// row opens the calculator directly: no account stands in between. Below the
// sheet, the live trackers from the same publish state (trackers.js, #287).

const COLUMNS = 'grid grid-cols-[2rem_1fr] sm:grid-cols-[2.75rem_1.1fr_1fr]'
const LETTER = 'flex items-center justify-center bg-gray-100 text-xs text-gray-500'

interface RowProps {
  number: number
  type: string
  label: string
  question: string
}

function QuestionRow({ number, type, label, question }: RowProps) {
  const answer = EXAMPLE_ANSWERS[type]
  return (
    <li className="border-t border-gray-200">
      <Link
        to={`/app/calculator/${type}`}
        className={`${COLUMNS} group relative outline-2 -outline-offset-2 outline-transparent hover:outline-green-700 focus-visible:outline-green-700`}
      >
        <span
          aria-hidden="true"
          className={`${LETTER} row-span-2 sm:row-span-1 border-r border-gray-200`}
        >
          {number}
        </span>
        <span className="px-4 sm:px-5 pt-3 sm:py-3.5">
          <span className="block text-base sm:text-[17px] font-semibold text-gray-900">
            {question}
          </span>
          <span className="block text-[13px] text-gray-500">{label}</span>
        </span>
        <span className="flex items-center gap-3 px-4 sm:px-5 pt-1 pb-3 sm:py-3.5 sm:border-l border-gray-200">
          {answer && (
            <span className="flex-1 flex flex-wrap sm:flex-nowrap items-baseline sm:items-center justify-between gap-x-3">
              <span className="text-[13px] sm:text-sm text-gray-500">{answer.lead}</span>
              <span className="ml-auto text-base sm:text-lg font-bold text-green-800 tabular-nums whitespace-nowrap">
                {answer.value}
              </span>
            </span>
          )}
          <ArrowRight
            aria-hidden="true"
            className="hidden sm:block w-4 h-4 flex-none text-gray-300 group-hover:text-green-700"
          />
        </span>
      </Link>
    </li>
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
            Every calculator is free and needs no account. These are the answers for the example
            numbers. Pick a question and put in your own.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
          <div aria-hidden="true" className={`${COLUMNS} h-7`}>
            <span className={`${LETTER} border-r border-gray-200`} />
            <span className={LETTER}>A</span>
            <span className={`${LETTER} max-sm:hidden border-l border-gray-200`}>B</span>
          </div>
          <ul>
            {publishedCalculators.map(({ type, label, question }, i) => (
              <QuestionRow
                key={type}
                number={i + 1}
                type={type}
                label={label}
                question={question}
              />
            ))}
          </ul>
        </div>

        {liveTrackers.length > 0 && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {liveTrackers.map(({ slug, to, title, description }) => (
              <Link
                key={slug}
                to={to}
                className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm hover:border-green-700"
              >
                <span className="block text-[13px] text-gray-500">Tracker · Live</span>
                <span className="block mt-0.5 text-[17px] font-semibold text-gray-900">
                  {title}
                </span>
                <span className="block mt-1 text-sm text-gray-600 leading-normal">
                  {description}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
