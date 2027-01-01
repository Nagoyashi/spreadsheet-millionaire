import { type ReactNode, useEffect, useState } from 'react'
import NumberPad from '../../components/phone/NumberPad'
import { formatField, type NumberFieldSpec } from '../../components/phone/numberField'
import ResultPanel from '../../components/phone/ResultPanel'
import Sheet from '../../components/phone/Sheet'
import SliderField from '../../components/phone/SliderField'
import type { FieldValue } from '../core/types'

export interface Answer {
  lead: string
  value: string
  detail: string
}

/** What a calculator made of number fields shows on phones. */
export interface PhoneView<Inputs, Results> {
  /** In the order they appear. */
  fields: { [K in keyof Inputs]?: NumberFieldSpec }
  chart: (
    results: Results,
    inputs: Inputs
  ) => {
    series: number[]
    /** Drawn dashed. */
    baseline?: number[]
    note: string
    start?: string
    end: string
    /** Where the marker rests until the person moves it. Default: the end. */
    answerAt?: number
  }
  /** The calculator's answer. */
  answer: (results: Results, inputs: Inputs) => Answer
  /** What to say about one point while the person drags along the chart. */
  at: (index: number, results: Results, inputs: Inputs) => Answer
  /** One more fact, shown below the fields. */
  extra?: (results: Results, inputs: Inputs) => string | null
}

interface Props<Inputs, Results> {
  view: PhoneView<Inputs, Results>
  inputs: Inputs
  set: (key: keyof Inputs & string) => (value: string | number) => void
  results: Results
  gradient: string
  /** Inputs that are not number fields. */
  children?: ReactNode
}

export default function FieldsPhone<Inputs extends object, Results>({
  view,
  inputs,
  set,
  results,
  gradient,
  children,
}: Props<Inputs, Results>) {
  const [selected, setSelected] = useState<number | null>(null)
  const [editing, setEditing] = useState<(keyof Inputs & string) | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: after a change, show the answer again
  useEffect(() => setSelected(null), [inputs])

  const { series, baseline, note, start, end, answerAt } = view.chart(results, inputs)
  const last = Math.max(0, series.length - 1)
  const index = Math.min(selected ?? answerAt ?? last, last)
  const shown = selected === null ? view.answer(results, inputs) : view.at(index, results, inputs)
  const extra = view.extra?.(results, inputs)

  const fields = Object.entries(view.fields) as [keyof Inputs & string, NumberFieldSpec][]
  const inputOf = (name: keyof Inputs & string) => inputs[name] as FieldValue
  const editingField = editing && view.fields[editing]

  return (
    <>
      <ResultPanel
        gradient={gradient}
        {...shown}
        series={series}
        baseline={baseline}
        selected={index}
        onSelect={setSelected}
        selectLabel="Move along the chart"
        selectedText={`${shown.lead} ${shown.value}`}
        chartNote={note}
        startLabel={start}
        endLabel={end}
      />

      <div className="max-w-xl mx-auto p-4 space-y-4">
        <div className="bg-white rounded-lg shadow-md px-4 py-2">
          {fields.map(([name, field]) => (
            <SliderField
              key={name}
              field={field}
              value={inputOf(name)}
              onChange={set(name)}
              onEdit={() => setEditing(name)}
            />
          ))}
        </div>
        {children}
        {extra && (
          <p className="bg-white rounded-lg shadow-md p-4 text-base text-gray-700">{extra}</p>
        )}
      </div>

      {editing && editingField && (
        <Sheet label={editingField.label} dim={false} onClose={() => setEditing(null)}>
          <div className="flex items-center justify-between min-h-11 px-1">
            <span className="text-base text-gray-600">{editingField.label}</span>
            <output className="text-3xl font-bold text-gray-900 tabular-nums">
              {formatField(editingField, inputOf(editing))}
            </output>
          </div>
          <NumberPad
            key={editing}
            field={editingField}
            value={inputOf(editing)}
            onChange={set(editing)}
            onDone={() => setEditing(null)}
          />
        </Sheet>
      )}
    </>
  )
}
