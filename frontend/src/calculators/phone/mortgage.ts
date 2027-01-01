import type { MortgageInputs, MortgageResult } from '../core/mortgage'
import { toNumber } from '../core/types'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

// The yearly data starts after the first year, so the loan itself comes first.
const balances = ({ principal, chartData }: MortgageResult) => [
  principal,
  ...chartData.map((p) => p.balance),
]

export const mortgagePhone: PhoneView<MortgageInputs, MortgageResult> = {
  fields: {
    home_price: amount('Home price', 1_500_000, 5000),
    down_payment: amount('Down payment', 500_000, 1000),
    annual_rate: percent('Yearly interest', 20, 12),
    loan_term: span('Loan term', 30),
    property_tax_rate: percent('Property tax per year', 5, 5),
    insurance_monthly: amount('Home insurance a month', 1000, 10),
  },
  chart: (results) => ({
    series: balances(results),
    note: 'What you still owe',
    end: `Year ${results.chartData.length}`,
    answerAt: 0,
  }),
  answer: ({ totalMonthly, monthlyMortgage }) => ({
    lead: 'Each month you pay',
    value: money(totalMonthly),
    detail: `${money(monthlyMortgage)} loan, ${money(totalMonthly - monthlyMortgage)} tax and insurance`,
  }),
  at: (i, results) => ({
    lead: i === 0 ? 'You borrow' : `After ${years(i)} you still owe`,
    value: money(balances(results)[i] ?? 0),
    detail: `${money(results.totalMonthly)} a month`,
  }),
  extra: ({ totalInterest, principal }, inputs) =>
    principal > 0
      ? `You borrow ${money(principal)} and pay ${money(totalInterest)} interest over ${years(toNumber(inputs.loan_term))}.`
      : null,
}
