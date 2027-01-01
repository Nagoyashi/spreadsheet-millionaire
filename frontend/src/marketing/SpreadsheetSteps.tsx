import { ClipboardCheck, FileSpreadsheet, TrendingUp } from 'lucide-react'

// How opening your own spreadsheet works. Every sentence has to match what
// src/spreadsheet/ really does (DECISIONS.md § "Net worth from a spreadsheet").
const STEPS = [
  {
    Icon: FileSpreadsheet,
    title: 'Open your file',
    body: 'Excel or CSV, or paste the cells from Google Sheets. English and German sheets both work.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Check what it read',
    body: 'It finds your accounts and compares its result with the total in your sheet, so you can see whether they agree.',
  },
  {
    Icon: TrendingUp,
    title: 'See where you stand',
    body: 'Your net worth and where it sits. If your sheet has dates, also how it changed over time.',
  },
]

export default function SpreadsheetSteps() {
  return (
    <section>
      <div className="max-w-6xl mx-auto px-6 py-20 sm:py-[88px]">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-3">
            Your spreadsheet
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-gray-900">
            Nothing to type in one by one
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-gray-500 max-w-[540px] mx-auto">
            Keep tracking the way you do now. When the numbers change, open the file again.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ Icon, title, body }) => (
            <li key={title} className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="inline-flex w-10 h-10 items-center justify-center rounded-[10px] bg-blue-50 mb-4">
                <Icon className="w-[19px] h-[19px] text-blue-600" aria-hidden="true" />
              </div>
              <h3 className="text-[15px] font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-[13.5px] text-gray-500 leading-[1.65]">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
