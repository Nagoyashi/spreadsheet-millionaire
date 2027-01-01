import type { DividendInputs, DividendResult } from '../core/dividend'
import { toNumber } from '../core/types'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

export const dividendPhone: PhoneView<DividendInputs, DividendResult> = {
  fields: {
    portfolio_value: amount('Invested today', 1_000_000, 5000),
    annual_contribution: amount('Added each year', 100_000, 500),
    years: span('Time', 60),
    dividend_yield: percent('Dividend per year', 20, 10),
    dividend_growth: percent('Dividend growth per year', 20, 15),
    tax_rate: percent('Tax on dividends', 50, 50, { step: 0.5 }),
  },
  chart: ({ chartData }) => ({
    series: chartData.map((p) => p.annualIncome),
    note: 'Income after tax',
    end: `Year ${chartData.length - 1}`,
  }),
  answer: ({ finalAnnualIncome, afterTaxMonthly }, inputs) => ({
    lead: `In ${years(toNumber(inputs.years))} you could get each month`,
    value: money(finalAnnualIncome / 12),
    detail: `${money(afterTaxMonthly)} a month today, after tax`,
  }),
  at: (i, { chartData }) => ({
    lead: i === 0 ? 'Today you get each month' : `In ${years(i)} you could get each month`,
    value: money((chartData[i]?.annualIncome ?? 0) / 12),
    detail: `From ${money(chartData[i]?.portfolio ?? 0)} invested`,
  }),
  extra: ({ finalPortfolio }, inputs) =>
    `If you reinvest every dividend, you could have ${money(finalPortfolio)} invested after ${years(toNumber(inputs.years))}.`,
}
