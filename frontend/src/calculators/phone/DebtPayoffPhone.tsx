import { ChevronRight, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import NumberPad from '../../components/phone/NumberPad'
import { formatField, MONEY_MAX, type NumberFieldSpec } from '../../components/phone/numberField'
import ResultPanel from '../../components/phone/ResultPanel'
import SegmentedControl from '../../components/phone/SegmentedControl'
import Sheet from '../../components/phone/Sheet'
import SliderField from '../../components/phone/SliderField'
import { fmt } from '../../utils/format'
import {
  calculate,
  type Debt,
  type DebtInputs,
  MAX_MONTHS,
  owedDebts,
  type Payoff,
  type Strategy,
  simulate,
} from '../core/debtPayoff'
import { toNumber } from '../core/types'

const EXTRA: NumberFieldSpec = {
  label: 'Extra each month',
  prefix: '$',
  min: 0,
  max: MONEY_MAX,
  slider: { max: 2000, step: 10 },
}

const DEBT_FIELDS = {
  balance: { label: 'Balance', prefix: '$', min: 0, max: MONEY_MAX },
  rate: { label: 'Interest', suffix: '%', min: 0, max: 50 },
  minimum: { label: 'Monthly', prefix: '$', min: 0, max: MONEY_MAX },
} satisfies Record<string, NumberFieldSpec>

type DebtField = keyof typeof DEBT_FIELDS
const DEBT_FIELD_NAMES = Object.keys(DEBT_FIELDS) as DebtField[]

const money = (n: number) => fmt(n, { compact: Math.abs(n) >= 1e9 })

function duration(months: number): string {
  const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return count(rest, 'month')
  return rest === 0 ? count(years, 'year') : `${count(years, 'year')} ${count(rest, 'month')}`
}

function headline(payoff: Payoff | null, month: number) {
  if (!payoff) return { lead: 'Nothing to pay off', value: 'No debt', detail: '' }
  const [owed = 0] = payoff.balances
  const detail = payoff.reached
    ? `${money(owed)} owed today, ${money(payoff.totalInterest)} interest to come`
    : 'The payments do not cover the interest'
  if (month < payoff.months) {
    return {
      lead: month === 0 ? 'Today you owe' : `After ${duration(month)} you still owe`,
      value: money(payoff.balances[month] ?? 0),
      detail,
    }
  }
  return payoff.reached
    ? { lead: 'Debt-free in', value: duration(payoff.months), detail }
    : { lead: 'At this pace you are debt-free', value: 'Never', detail }
}

function effectOfExtra(inputs: DebtInputs, strategy: Strategy, payoff: Payoff | null): string {
  if (!payoff?.reached || toNumber(inputs.extra_payment) <= 0) {
    return 'Slide to see how much sooner you could finish.'
  }
  const without = simulate(owedDebts(inputs.debts), 0, strategy)
  if (!without.reached) return 'Without it, your payments would never clear this debt.'
  const saved = money(without.totalInterest - payoff.totalInterest)
  const sooner = without.months - payoff.months
  return sooner > 0
    ? `Saves ${saved} in interest and ${duration(sooner)}.`
    : `Saves ${saved} in interest.`
}

interface Props {
  inputs: DebtInputs
  setExtraPayment: (value: string) => void
  /** Returns the id of the new debt. */
  addDebt: () => number
  removeDebt: (id: number) => void
  updateDebt: (id: number, field: keyof Debt, value: string) => void
  gradient: string
}

export default function DebtPayoffPhone({
  inputs,
  setExtraPayment,
  addDebt,
  removeDebt,
  updateDebt,
  gradient,
}: Props) {
  const [strategy, setStrategy] = useState<Strategy>('avalanche')
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)
  const [editingExtra, setEditingExtra] = useState(false)
  const [editingDebt, setEditingDebt] = useState<{ id: number; field: DebtField } | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: after a change, show the final result again
  useEffect(() => setSelectedMonth(null), [inputs, strategy])

  const results = useMemo(() => calculate(inputs), [inputs])
  const payoff = results?.[strategy] ?? null
  const effect = useMemo(() => effectOfExtra(inputs, strategy, payoff), [inputs, strategy, payoff])

  const series = payoff?.balances ?? [0]
  const month = Math.min(selectedMonth ?? series.length - 1, series.length - 1)
  const { lead, value, detail } = headline(payoff, month)

  const sameInterest = !!results && Math.abs(results.interestSaved) < 1
  const strategyNote = (option: Payoff | undefined) => {
    if (!option) return undefined
    if (!option.reached) return 'Never clears'
    return sameInterest ? 'Same interest' : `${money(option.totalInterest)} interest`
  }

  const openDebt = editingDebt && inputs.debts.find((d) => d.id === editingDebt.id)
  const closeDebt = () => setEditingDebt(null)

  return (
    <>
      <ResultPanel
        gradient={gradient}
        lead={lead}
        value={value}
        detail={detail}
        series={series}
        selected={month}
        onSelect={setSelectedMonth}
        selectLabel="Look at a month"
        selectedText={`${lead} ${value}`}
        chartNote="What you still owe"
        endLabel={payoff && !payoff.reached ? `${MAX_MONTHS / 12} years` : 'Debt-free'}
      />

      <div className="max-w-xl mx-auto p-4 space-y-4">
        <SegmentedControl<Strategy>
          label="Payoff method"
          value={strategy}
          onChange={setStrategy}
          options={[
            { value: 'avalanche', label: 'Avalanche', note: strategyNote(results?.avalanche) },
            { value: 'snowball', label: 'Snowball', note: strategyNote(results?.snowball) },
          ]}
        />

        <div className="bg-white rounded-lg shadow-md px-4 pt-1 pb-3">
          <SliderField
            field={EXTRA}
            value={inputs.extra_payment}
            onChange={setExtraPayment}
            onEdit={() => setEditingExtra(true)}
          />
          <p className="text-sm text-gray-600">{effect}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden divide-y divide-gray-100">
          {inputs.debts.map((debt) => (
            <button
              key={debt.id}
              type="button"
              onClick={() => setEditingDebt({ id: debt.id, field: 'balance' })}
              className="w-full min-h-16 px-4 py-2.5 flex items-center gap-3 text-left active:bg-gray-50"
            >
              <span className="flex-1 min-w-0">
                <span className="block truncate text-base font-semibold text-gray-800">
                  {debt.name || 'Unnamed debt'}
                </span>
                <span className="block text-sm text-gray-500">
                  {formatField(DEBT_FIELDS.rate, debt.rate)} interest,{' '}
                  {formatField(DEBT_FIELDS.minimum, debt.minimum)} a month
                </span>
              </span>
              <span className="text-lg font-bold text-gray-800 tabular-nums">
                {formatField(DEBT_FIELDS.balance, debt.balance)}
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setEditingDebt({ id: addDebt(), field: 'balance' })}
            className="w-full min-h-13 flex items-center justify-center gap-1.5 text-base font-semibold text-blue-700 active:bg-gray-50"
          >
            <Plus className="w-4 h-4" /> Add a debt
          </button>
        </div>
      </div>

      {editingExtra && (
        <Sheet label={EXTRA.label} dim={false} onClose={() => setEditingExtra(false)}>
          <div className="flex items-center justify-between min-h-11 px-1">
            <span className="text-base text-gray-600">{EXTRA.label}</span>
            <output className="text-3xl font-bold text-gray-900 tabular-nums">
              {formatField(EXTRA, inputs.extra_payment)}
            </output>
          </div>
          <NumberPad
            field={EXTRA}
            value={inputs.extra_payment}
            onChange={setExtraPayment}
            onDone={() => setEditingExtra(false)}
          />
        </Sheet>
      )}

      {editingDebt && openDebt && (
        <Sheet label="Edit debt" dim={false} onClose={closeDebt}>
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Debt name"
              value={openDebt.name}
              onChange={(e) => updateDebt(openDebt.id, 'name', e.target.value)}
              className="flex-1 min-w-0 h-11 px-3 border border-gray-300 rounded-lg text-base font-semibold text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => {
                removeDebt(openDebt.id)
                closeDebt()
              }}
              className="h-11 px-2 text-base font-semibold text-red-600"
            >
              Remove
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEBT_FIELD_NAMES.map((name) => {
              const active = name === editingDebt.field
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEditingDebt({ id: openDebt.id, field: name })}
                  className={`h-15 px-2.5 rounded-lg border-2 text-left min-w-0 ${active ? 'border-blue-600' : 'border-gray-200'}`}
                >
                  <span className="block text-[13px] text-gray-600">{DEBT_FIELDS[name].label}</span>
                  <span className="block truncate text-base font-bold text-gray-900 tabular-nums">
                    {formatField(DEBT_FIELDS[name], openDebt[name])}
                  </span>
                </button>
              )
            })}
          </div>
          <NumberPad
            key={`${openDebt.id}-${editingDebt.field}`}
            field={DEBT_FIELDS[editingDebt.field]}
            value={openDebt[editingDebt.field]}
            onChange={(v) => updateDebt(openDebt.id, editingDebt.field, v)}
            onDone={closeDebt}
          />
        </Sheet>
      )}
    </>
  )
}
