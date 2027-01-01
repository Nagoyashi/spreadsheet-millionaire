import { useId } from 'react'
import type { TileArt } from '../calculators/tileArt'

// A flat white picture for a coloured tile, the one drawing style of the app and
// the marketing pages. The shapes live in calculators/tileArt.ts and marketing/art.ts.
export default function TilePicture({ art }: { art?: TileArt }) {
  const maskId = useId()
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
