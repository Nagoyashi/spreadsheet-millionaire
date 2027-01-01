import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

// Closing call to action above the footer: a green sheet with its grid showing.
const GRID = {
  backgroundImage:
    'linear-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.09) 1px, transparent 1px)',
  backgroundSize: '112px 36px',
  backgroundPosition: 'center',
}

export default function CtaBand() {
  return (
    <section className="bg-green-800" style={GRID}>
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20 text-center">
        <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight text-white">
          Your numbers are waiting.
        </h2>
        <p className="mt-4 mx-auto max-w-[460px] text-[17px] leading-relaxed text-green-50">
          Open your own spreadsheet or try a calculator. Neither needs an account.
        </p>

        <div className="mt-[34px] flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/app/net-worth/spreadsheet"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-[10px] bg-white text-green-800 text-[15px] font-semibold hover:bg-green-50 transition"
          >
            Open your spreadsheet
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[50px] px-7 rounded-[10px] border border-white/50 bg-green-800 text-white text-[15px] font-semibold hover:bg-green-900 transition"
          >
            Try the calculators
          </Link>
        </div>

        <p className="mt-[22px] text-[13px] text-green-50">
          No credit card, no trial — it's just free.
        </p>
      </div>
    </section>
  )
}
