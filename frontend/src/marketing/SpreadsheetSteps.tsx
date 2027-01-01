import TilePicture from '../components/TilePicture'
import { CHECKED, OPEN_FILE, STANDING } from './art'

// How opening your own spreadsheet works. Every sentence has to match what
// src/spreadsheet/ really does (DECISIONS.md § "Net worth from a spreadsheet").
const STEPS = [
  {
    art: OPEN_FILE,
    gradient: 'from-green-500 to-emerald-600',
    title: 'Open your file',
    body: 'Excel or CSV, or paste the cells from Google Sheets. English and German sheets both work.',
  },
  {
    art: CHECKED,
    gradient: 'from-sky-500 to-blue-600',
    title: 'Check what it read',
    body: 'It finds your accounts and compares its result with the total in your sheet, so you can see whether they agree.',
  },
  {
    art: STANDING,
    gradient: 'from-indigo-500 to-blue-600',
    title: 'See where you stand',
    body: 'Your net worth and where it sits. If your sheet has dates, also how it changed over time.',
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

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ art, gradient, title, body }) => (
            <li
              key={title}
              className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100"
            >
              <div className={`h-36 py-4 bg-linear-to-r ${gradient}`}>
                <TilePicture art={art} />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                <p className="mt-1.5 text-[15px] text-gray-600 leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
