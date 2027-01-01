import type { InvestmentFeeInputs, InvestmentFeeResult } from '../core/investmentFee'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

// The cheaper fund can be given the higher fee, so name whichever costs more.
const costs = (low: number, high: number) => ({
  who: high > low ? 'The low-cost fund' : 'The high-cost fund',
  value: money(Math.abs(low - high)),
})

export const investmentFeePhone: PhoneView<InvestmentFeeInputs, InvestmentFeeResult> = {
  fields: {
    initial_investment: amount('Starting amount', 100_000, 500),
    monthly_contribution: amount('Added each month', 3000, 25),
    annual_return: percent('Yearly return before fees', 30, 15),
    years: span('Time', 60),
    low_fee: percent('Fee of the low-cost fund', 5, 3, { step: 0.05 }),
    high_fee: percent('Fee of the high-cost fund', 5, 3, { step: 0.05 }),
  },
  chart: ({ chartData }) => ({
    series: chartData.map((p) => p.lowFee),
    baseline: chartData.map((p) => p.highFee),
    note: 'Dashed: high-cost fund',
    end: `Year ${chartData.length - 1}`,
  }),
  answer: ({ lowFeeValue, highFeeValue }) => {
    const { who, value } = costs(lowFeeValue, highFeeValue)
    return {
      lead: `${who} costs you`,
      value,
      detail: `${money(highFeeValue)} instead of ${money(lowFeeValue)}`,
    }
  },
  at: (i, { chartData }) => {
    const { lowFee = 0, highFee = 0 } = chartData[i] ?? {}
    const { who, value } = costs(lowFee, highFee)
    return {
      lead: `After ${years(i)}: ${who.toLowerCase()} costs you`,
      value,
      detail: `${money(highFee)} instead of ${money(lowFee)}`,
    }
  },
  extra: ({ feePct }) =>
    feePct > 0 ? `That is ${feePct.toFixed(1)}% of what you could have had.` : null,
}
