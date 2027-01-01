import { Link } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import SpreadsheetPicture from './SpreadsheetPicture'

// The one thing the page has to land: what this is and why it's worth a click.
// One badge, one headline, one subline, two CTAs, a trust row, and a
// picture of a spreadsheet becoming a net worth. Both CTAs work without an account,
// because that is what people asked for: keep their own spreadsheet, no signup.
//
// Every claim here has to match the product and PrivacyPage.jsx. "Open source"
// stays out until the repo has a licence file.

const TRUST_ITEMS = ['No account needed', 'Your file stays on your device', 'Code on GitHub']

export default function Hero() {
  return (
    <section className="bg-white">
      <div className="max-w-6xl mx-auto px-6 pt-10 pb-16 sm:pt-[72px] sm:pb-20 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-14 items-center">
        <div>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-semibold uppercase tracking-[0.04em] text-amber-700">
            Free while in beta
          </span>

          <h1 className="mt-6 text-[30px] sm:text-[52px] lg:text-[46px] font-bold tracking-[-0.03em] text-gray-900 leading-[1.06] text-balance">
            Keep your spreadsheet.
            <br />
            See where you stand.
          </h1>

          <p className="mt-5 max-w-[520px] text-lg leading-[1.65] text-gray-600">
            Open the Excel or CSV file you already keep and see your net worth. Then plan what comes
            next with twelve free calculators.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center gap-3">
            <Link
              to="/app/net-worth/spreadsheet"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-[26px] rounded-[10px] bg-blue-600 text-white text-[15px] font-semibold shadow-xs hover:bg-blue-700 transition"
            >
              Open your spreadsheet
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/app"
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-[26px] rounded-[10px] bg-white border border-gray-300 text-gray-900 text-[15px] font-semibold hover:border-gray-400 transition"
            >
              Try the calculators
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-gray-500">
            {TRUST_ITEMS.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check
                  className="w-3.5 h-3.5 text-amber-600"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        <SpreadsheetPicture />
      </div>
    </section>
  )
}
