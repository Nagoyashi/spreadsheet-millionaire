import { Star } from 'lucide-react'
import { Link } from 'react-router'
import CalculatorArt from '../../calculators/CalculatorArt'

export interface TileCalculator {
  type: string
  label: string
  tileName: string
  question: string
  gradient: string
}

interface Props {
  calculator: TileCalculator
  starred: boolean
  /** Left out for guests, because favourites belong to an account. */
  onStar?: () => void
}

// A calculator as an app icon: its picture, with a short name below.
export default function CalculatorTile({ calculator, starred, onStar }: Props) {
  const { type, label, tileName, question, gradient } = calculator
  return (
    <div className="relative">
      <Link
        to={`/app/calculator/${type}`}
        aria-label={`${tileName}: ${question}`}
        className="pressable block"
      >
        <span
          className={`block aspect-square rounded-3xl p-3 bg-linear-to-br ${gradient} shadow-[inset_0_-3px_0_rgb(0_0_0/0.16)]`}
        >
          <CalculatorArt type={type} className="w-full h-full drop-shadow-md" />
        </span>
        <span className="block mt-1.5 truncate text-center text-[13px] min-[360px]:text-[14px] leading-5 font-semibold text-gray-800">
          {tileName}
        </span>
      </Link>
      {onStar && (
        <button
          type="button"
          onClick={onStar}
          aria-pressed={starred}
          aria-label={`Favourite: ${label}`}
          className="absolute -top-1 -right-1 w-11 h-11 flex items-center justify-center text-white"
        >
          <Star
            className={`w-5 h-5 drop-shadow ${starred ? 'fill-amber-300 text-amber-300' : ''}`}
          />
        </button>
      )}
    </div>
  )
}
