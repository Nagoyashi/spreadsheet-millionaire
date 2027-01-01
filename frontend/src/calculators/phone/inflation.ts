import type { InflationInputs, InflationResult } from '../core/inflation'
import { toNumber } from '../core/types'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

const costIn = (year: number, cost: number, today: number) => ({
  lead: year === 0 ? 'Today it costs' : `In ${years(year)} it will cost`,
  value: money(cost),
  detail: `What you can buy today for ${money(today)}`,
})

export const inflationPhone: PhoneView<InflationInputs, InflationResult> = {
  fields: {
    current_amount: amount('Price today', 500_000, 500),
    inflation_rate: percent('Yearly inflation', 20, 10),
    years: span('Time', 100, { slider: 50 }),
    desired_future_amount: amount('Money you will have then', 1_000_000, 5000),
  },
  chart: ({ chartData }) => ({
    series: chartData.map((p) => p.nominal),
    baseline: chartData.map((p) => p.real),
    note: 'Dashed: price today',
    end: `Year ${chartData.length - 1}`,
  }),
  answer: ({ futureValue }, inputs) =>
    costIn(toNumber(inputs.years), futureValue, toNumber(inputs.current_amount)),
  at: (i, { chartData }, inputs) =>
    costIn(i, chartData[i]?.nominal ?? 0, toNumber(inputs.current_amount)),
  extra: ({ todayNeeded }, inputs) =>
    `${money(toNumber(inputs.desired_future_amount))} in ${years(toNumber(inputs.years))} buys as much as ${money(todayNeeded)} today.`,
}
