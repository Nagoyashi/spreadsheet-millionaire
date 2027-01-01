import { useEffect, useState } from 'react'
import NumberPad from '../../components/phone/NumberPad'
import { formatField, MONEY_MAX, type NumberFieldSpec } from '../../components/phone/numberField'
import ResultPanel from '../../components/phone/ResultPanel'
import SegmentedControl from '../../components/phone/SegmentedControl'
import Sheet from '../../components/phone/Sheet'
import SliderField from '../../components/phone/SliderField'
import { fmt } from '../../utils/format'
import type { CompoundInputs, CompoundResult } from '../core/compoundInterest'
import { toNumber } from '../core/types'

// Same limits as the desktop inputs. The slider covers the usual range.
const FIELDS = {
  principal: {
    label: 'Starting amount',
    prefix: '$',
    min: 0,
    max: MONEY_MAX,
    slider: { max: 100_000, step: 500 },
  },
  monthly_contribution: {
    label: 'Added each month',
    prefix: '$',
    min: 0,
    max: MONEY_MAX,
    slider: { max: 3000, step: 25 },
  },
  annual_rate: {
    label: 'Yearly return',
    suffix: '%',
    min: 0,
    max: 50,
    slider: { max: 15, step: 0.1 },
  },
  years: {
    label: 'Time',
    suffix: ' years',
    min: 1,
    max: 100,
    whole: true,
    slider: { max: 50, step: 1 },
  },
} satisfies Record<string, NumberFieldSpec>

type FieldName = keyof typeof FIELDS
const FIELD_NAMES = Object.keys(FIELDS) as FieldName[]

const FREQUENCIES = [
  { value: 1, label: 'Yearly' },
  { value: 4, label: 'Quarterly' },
  { value: 12, label: 'Monthly' },
  { value: 365, label: 'Daily' },
]

const money = (n: number) => fmt(n, { compact: Math.abs(n) >= 1e9 })

interface Props {
  inputs: CompoundInputs
  set: (key: keyof CompoundInputs) => (value: string | number) => void
  results: CompoundResult
  gradient: string
}

export default function CompoundInterestPhone({ inputs, set, results, gradient }: Props) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [editing, setEditing] = useState<FieldName | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: after a change, show the final result again
  useEffect(() => setSelectedYear(null), [inputs])

  const { chartData } = results
  const lastYear = chartData.length - 1
  const year = Math.min(selectedYear ?? lastYear, lastYear)
  const point = chartData[year] ?? { value: 0, contributions: 0 }
  const after =
    year === 0 ? 'You start with' : `After ${year} ${year === 1 ? 'year' : 'years'} you could have`

  return (
    <>
      <ResultPanel
        gradient={gradient}
        lead={after}
        value={money(point.value)}
        detail={`${money(point.contributions)} paid in, ${money(point.value - point.contributions)} growth`}
        series={chartData.map((p) => p.value)}
        baseline={chartData.map((p) => p.contributions)}
        selected={year}
        onSelect={setSelectedYear}
        selectLabel="Look at a year"
        selectedText={`Year ${year}: ${money(point.value)}`}
        chartNote="Dashed: what you paid in"
        endLabel={`Year ${lastYear}`}
      />

      <div className="max-w-xl mx-auto p-4 space-y-4">
        <div className="bg-white rounded-lg shadow-md px-4 py-2">
          {FIELD_NAMES.map((name) => (
            <SliderField
              key={name}
              field={FIELDS[name]}
              value={inputs[name]}
              onChange={set(name)}
              onEdit={() => setEditing(name)}
            />
          ))}
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 space-y-2.5">
          <p className="text-base text-gray-600">Interest is added</p>
          <SegmentedControl
            label="Interest is added"
            options={FREQUENCIES}
            value={toNumber(inputs.compound_frequency)}
            onChange={set('compound_frequency')}
          />
        </div>
      </div>

      {editing && (
        <Sheet label={FIELDS[editing].label} dim={false} onClose={() => setEditing(null)}>
          <div className="flex items-center justify-between min-h-11 px-1">
            <span className="text-base text-gray-600">{FIELDS[editing].label}</span>
            <output className="text-3xl font-bold text-gray-900 tabular-nums">
              {formatField(FIELDS[editing], inputs[editing])}
            </output>
          </div>
          <NumberPad
            key={editing}
            field={FIELDS[editing]}
            value={inputs[editing]}
            onChange={set(editing)}
            onDone={() => setEditing(null)}
          />
        </Sheet>
      )}
    </>
  )
}
