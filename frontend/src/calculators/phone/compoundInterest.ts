import type { CompoundInputs, CompoundResult } from '../core/compoundInterest'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

const after = (year: number, { chartData }: CompoundResult) => {
  const { value = 0, contributions = 0 } = chartData[year] ?? {}
  return {
    lead: year === 0 ? 'You start with' : `After ${years(year)} you could have`,
    value: money(value),
    detail: `${money(contributions)} paid in, ${money(value - contributions)} growth`,
  }
}

export const compoundInterestPhone: PhoneView<CompoundInputs, CompoundResult> = {
  fields: {
    principal: amount('Starting amount', 100_000, 500),
    monthly_contribution: amount('Added each month', 3000, 25),
    annual_rate: percent('Yearly return', 50, 15),
    years: span('Time', 100, { slider: 50 }),
  },
  chart: ({ chartData }) => ({
    series: chartData.map((p) => p.value),
    baseline: chartData.map((p) => p.contributions),
    note: 'Dashed: what you paid in',
    end: `Year ${chartData.length - 1}`,
  }),
  answer: (results) => after(results.chartData.length - 1, results),
  at: after,
}
