import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { TILE_ART } from '../calculators/tileArt'
import TilePicture from '../components/TilePicture'

// Closing call to action above the footer, in the gradient of the app's start
// screen, with a row of the calculator pictures.
const PICTURES = ['fire', 'compound', 'mortgage', 'investment_fee', 'coast_fire']

export default function CtaBand() {
  return (
    <section className="bg-linear-to-r from-indigo-600 to-purple-600">
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20 text-center">
        <div className="mb-8 flex justify-center gap-2.5 sm:gap-4" aria-hidden="true">
          {PICTURES.map((type) => (
            <span
              key={type}
              className="w-13 h-13 sm:w-20 sm:h-20 p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white/15"
            >
              <TilePicture art={TILE_ART[type]} />
            </span>
          ))}
        </div>
        <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight text-white">
          Your numbers are waiting.
        </h2>
        <p className="mt-4 mx-auto max-w-[460px] text-[17px] leading-relaxed text-indigo-100">
          Open your own spreadsheet or try a calculator. Neither needs an account.
        </p>

        <div className="mt-[34px] flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/app/net-worth/spreadsheet"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-[10px] bg-white text-indigo-700 text-[15px] font-semibold hover:bg-indigo-50 transition"
          >
            Open your spreadsheet
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[50px] px-7 rounded-[10px] border border-white/50 text-white text-[15px] font-semibold hover:bg-white/5 transition"
          >
            Try the calculators
          </Link>
        </div>

        <p className="mt-[22px] text-[13px] text-indigo-100">
          No credit card, no trial — it's just free.
        </p>
      </div>
    </section>
  )
}
