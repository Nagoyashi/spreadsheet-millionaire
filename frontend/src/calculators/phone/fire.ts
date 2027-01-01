import type { FireInputs, FireResult } from '../core/fire'
import type { PhoneView } from './FieldsPhone'
import { amount, percent } from './fields'
import { money, years } from './format'

export const firePhone: PhoneView<FireInputs, FireResult> = {
  fields: {
    annual_income: amount('Yearly income', 300_000, 1000),
    annual_expenses: amount('Yearly expenses', 200_000, 1000),
    savings_rate: percent('Share of income you save', 100, 100, { step: 1 }),
    current_savings: amount('Saved so far', 1_000_000, 5000),
    expected_return: percent('Yearly return', 30, 15),
    withdrawal_rate: percent('Taken out each year later', 20, 10, { min: 0.1 }),
  },
  chart: ({ chartData, fireYear }) => ({
    series: chartData.map((p) => p.portfolio),
    baseline: chartData.map((p) => p.target),
    note: 'Dashed: what you need',
    end: `Year ${chartData.length - 1}`,
    answerAt: fireYear ?? undefined,
  }),
  answer: ({ yearsToFire, retirementYear, fireNumber }) => {
    if (yearsToFire === null) {
      return {
        lead: 'At this pace you could stop working in',
        value: '100+ years',
        detail: `You need ${money(fireNumber)}`,
      }
    }
    return {
      lead: yearsToFire === 0 ? 'You could stop working' : 'You could stop working in',
      value: yearsToFire === 0 ? 'Now' : years(yearsToFire),
      detail: `In ${retirementYear}, with ${money(fireNumber)}`,
    }
  },
  at: (i, { chartData, fireNumber }) => ({
    lead: i === 0 ? 'Today you have' : `After ${years(i)} you could have`,
    value: money(chartData[i]?.portfolio ?? 0),
    detail: `You need ${money(fireNumber)}`,
  }),
  extra: ({ annualSavings }) => `You save ${money(annualSavings)} a year.`,
}
