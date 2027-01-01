import { Star } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { TILE_ART } from '../../calculators/tileArt'

export interface TileCalculator {
  type: string
  label: string
  question: string
  gradient: string
}

function Picture({ type }: { type: string }) {
  const maskId = useId()
  const art = TILE_ART[type]
  if (!art) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 108 84" className="block w-full h-full">
      <mask id={maskId}>
        <path d="M0 0H108V84H0Z" fill="white" />
        {art.cut && <path d={art.cut} fill="black" />}
      </mask>
      <g fill="white" mask={`url(#${maskId})`}>
        {art.soft && <path d={art.soft} fillOpacity={0.5} />}
        <path d={art.solid} />
      </g>
    </svg>
  )
}

interface Props {
  calculator: TileCalculator
  starred: boolean
  /** Left out for guests, because favourites belong to an account. */
  onStar?: () => void
}

export default function CalculatorTile({ calculator, starred, onStar }: Props) {
  const { type, label, question, gradient } = calculator
  return (
    <div className="relative">
      <Link
        to={`/app/calculator/${type}`}
        className="h-full flex flex-col rounded-xl overflow-hidden bg-white shadow-sm active:shadow-none"
      >
        <span className={`h-24 py-2 bg-linear-to-r ${gradient}`}>
          <Picture type={type} />
        </span>
        <span className="px-3 pt-2.5 pb-3">
          <span className="block text-[15px] leading-5 font-semibold text-gray-800">
            {question}
          </span>
          <span className="block mt-1 text-[13px] text-gray-500">{label}</span>
        </span>
      </Link>
      {onStar && (
        <button
          type="button"
          onClick={onStar}
          aria-pressed={starred}
          aria-label={`Favourite: ${label}`}
          className="absolute top-0 right-0 w-11 h-11 flex items-center justify-center text-white"
        >
          <Star className={`w-5 h-5 ${starred ? 'fill-current' : ''}`} />
        </button>
      )}
    </div>
  )
}
