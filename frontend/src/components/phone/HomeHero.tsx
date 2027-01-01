import { Link } from 'react-router'
import CalculatorArt from '../../calculators/CalculatorArt'
import { useGradientStatusBar } from '../../hooks/useStatusBarColor'
import type { TileCalculator } from './CalculatorTile'

interface Props {
  calculator: TileCalculator
  lead: string
  question: string
  action: string
}

// Top of the start screen: one calculator, in its own colours and with its
// picture, so opening it feels like going further into the same screen.
export default function HomeHero({ calculator, lead, question, action }: Props) {
  const { type, gradient } = calculator
  useGradientStatusBar(gradient, 0.9)
  return (
    <header className={`bg-linear-to-r ${gradient} text-white rounded-b-[2rem] overflow-hidden`}>
      <div className="bg-black/10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto pl-5 pr-3 pt-4 pb-6">
          <p className="text-[15px] font-bold tracking-tight">SpreadsheetMillionaire</p>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[15px] leading-5">{lead}</p>
              <p className="mt-1 text-[26px] leading-8 font-bold tracking-tight text-balance">
                {question}
              </p>
              <Link
                to={`/app/calculator/${type}`}
                className="pressable mt-4 inline-flex items-center h-12 px-6 rounded-2xl bg-white text-gray-900 text-base font-bold shadow-[0_3px_0_rgb(0_0_0/0.2)]"
              >
                {action}
              </Link>
            </div>
            <CalculatorArt type={type} className="w-36 h-36 shrink-0 drop-shadow-lg" />
          </div>
        </div>
      </div>
    </header>
  )
}
