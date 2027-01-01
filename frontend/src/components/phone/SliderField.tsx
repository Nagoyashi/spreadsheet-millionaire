import type { FieldValue } from '../../calculators/core/types'
import { toNumber } from '../../calculators/core/types'
import { formatField, type NumberFieldSpec } from './numberField'

interface Props {
  field: NumberFieldSpec
  value: FieldValue
  onChange: (value: string) => void
  onEdit: () => void
}

// A slider for quick changes. Tapping the number opens the number pad, which
// also reaches values beyond the slider's range.
export default function SliderField({ field, value, onChange, onEdit }: Props) {
  const { label, slider } = field
  if (!slider) return null
  const shown = Math.min(slider.max, Math.max(field.min, toNumber(value)))
  const filled = ((shown - field.min) / (slider.max - field.min)) * 100

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-base text-gray-600">{label}</span>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`${label}: ${formatField(field, value)}. Type a value`}
          className="min-h-11 min-w-11 text-right text-lg font-bold text-blue-700 tabular-nums"
        >
          {formatField(field, value)}
        </button>
      </div>
      <input
        type="range"
        min={field.min}
        max={slider.max}
        step={slider.step}
        value={shown}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        aria-valuetext={formatField(field, value)}
        className="phone-slider -mt-1.5"
        style={{ '--filled': `${filled}%` } as React.CSSProperties}
      />
    </div>
  )
}
