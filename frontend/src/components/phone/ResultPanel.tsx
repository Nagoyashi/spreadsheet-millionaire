import type { ReactNode } from 'react'
import { areaPath, linePath, xAt, yAt } from './chartShape'

interface FrameProps {
  /** The calculator's Tailwind gradient from the registry. */
  gradient: string
  lead: string
  value: string
  detail: string
  children: ReactNode
}

// The answer, with room for a picture of it. Stays below the calculator header
// while the inputs scroll, so a change and its effect are visible together.
export function ResultFrame({ gradient, lead, value, detail, children }: FrameProps) {
  return (
    <section
      aria-label="Result"
      className={`sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 bg-linear-to-r ${gradient} text-white`}
    >
      {/* A light shade keeps the small white text readable on bright gradients. */}
      <div className="bg-black/15">
        <div className="px-5 pt-1 max-w-xl mx-auto" aria-live="polite">
          <p className="text-[15px] leading-5">{lead}</p>
          <p
            className={`font-bold tracking-tight tabular-nums whitespace-nowrap leading-tight ${value.length > 13 ? 'text-3xl' : 'text-[42px]'}`}
          >
            {value}
          </p>
          <p className="min-h-5 text-[15px] leading-5 tabular-nums">{detail}</p>
        </div>
        {children}
      </div>
    </section>
  )
}

interface Props extends Omit<FrameProps, 'children'> {
  series: number[]
  /** Drawn dashed, for comparison with the main series. */
  baseline?: number[]
  selected: number
  onSelect: (index: number) => void
  selectLabel: string
  selectedText: string
  chartNote: string
  startLabel?: string
  endLabel: string
}

// The answer with a chart the person can drag along.
export default function ResultPanel({
  series,
  baseline,
  selected,
  onSelect,
  selectLabel,
  selectedText,
  chartNote,
  startLabel = 'Today',
  endLabel,
  ...answer
}: Props) {
  const highest = Math.max(0, ...series, ...(baseline ?? []))
  const x = xAt(selected, series.length)
  const y = yAt(series[selected] ?? 0, highest)

  return (
    <ResultFrame {...answer}>
      <div className="relative h-24 mt-2 max-w-xl mx-auto">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path d={areaPath(series, highest)} fill="white" fillOpacity={0.2} />
          <path
            d={linePath(series, highest)}
            fill="none"
            stroke="white"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
          />
          {baseline && (
            <path
              d={linePath(baseline, highest)}
              fill="none"
              stroke="white"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            d={`M${x} 2V100`}
            stroke="white"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          aria-hidden="true"
          className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          style={{ left: `${x}%`, top: `${y}%` }}
        />
        <input
          type="range"
          min={0}
          max={Math.max(0, series.length - 1)}
          value={selected}
          onChange={(e) => onSelect(Number(e.target.value))}
          aria-label={selectLabel}
          aria-valuetext={selectedText}
          className="absolute inset-0 w-full h-full m-0 opacity-0 cursor-ew-resize touch-pan-y"
        />
      </div>

      <div className="px-5 pt-1 pb-3 max-w-xl mx-auto flex justify-between text-[13px]">
        <span>{startLabel}</span>
        <span>{chartNote}</span>
        <span>{endLabel}</span>
      </div>
    </ResultFrame>
  )
}
