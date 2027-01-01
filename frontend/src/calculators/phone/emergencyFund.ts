import type { EmergencyFundInputs, EmergencyFundResult } from '../core/emergencyFund'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { duration, money } from './format'

export const emergencyFundPhone: PhoneView<EmergencyFundInputs, EmergencyFundResult> = {
  fields: {
    monthly_expenses: amount('Monthly expenses', 15_000, 50),
    target_months: span('Months it should cover', 24, { suffix: '' }),
    current_savings: amount('Saved so far', 100_000, 500),
    monthly_contribution: amount('Added each month', 3000, 25),
    interest_rate: percent('Yearly interest on savings', 20, 10),
  },
  chart: ({ balances, targetAmount, alreadyFunded, reached }) => ({
    series: balances,
    baseline: balances.map(() => targetAmount),
    note: 'Dashed: your target',
    end: alreadyFunded ? '' : reached ? 'Full' : '50 years',
  }),
  answer: ({ alreadyFunded, reached, monthsToGoal, targetAmount, gap }) => {
    const detail = `${money(targetAmount)} target, ${money(gap)} to go`
    if (alreadyFunded) return { lead: 'Your emergency fund is', value: 'Full', detail }
    return {
      lead: reached ? 'Your fund is full in' : 'At this pace your fund is full in',
      value: reached ? duration(monthsToGoal) : '50+ years',
      detail,
    }
  },
  at: (i, { balances, targetAmount }) => ({
    lead: i === 0 ? 'Today you have' : `After ${duration(i)} you have`,
    value: money(balances[i] ?? 0),
    detail: `${money(targetAmount)} target`,
  }),
}
