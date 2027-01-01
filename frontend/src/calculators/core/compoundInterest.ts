// Compound interest, as plain functions. Both the desktop and the phone layout
// call these, so the two can never disagree about a figure.

import { type FieldValue, toNumber } from './types'

export interface CompoundInputs {
  principal: FieldValue
  monthly_contribution: FieldValue
  annual_rate: FieldValue
  years: FieldValue
  compound_frequency: FieldValue
}

export interface CompoundYear {
  year: number
  value: number
  contributions: number
}

export interface CompoundResult {
  totalValue: number
  totalContrib: number
  totalInterest: number
  chartData: CompoundYear[]
}

export const COMPOUND_DEFAULTS = {
  version: 1,
  principal: 10000,
  monthly_contribution: 500,
  annual_rate: 7,
  years: 20,
  compound_frequency: 12,
}

export function calculate(inputs: CompoundInputs): CompoundResult {
  const P = toNumber(inputs.principal)
  const pmt = toNumber(inputs.monthly_contribution)
  const r = toNumber(inputs.annual_rate) / 100
  const t = toNumber(inputs.years)
  const n = Number.parseInt(String(inputs.compound_frequency), 10) || 12

  const ratePerPeriod = r / n
  // pmt is a *monthly* amount: 12·pmt per year, spread across n periods.
  const periodicContrib = pmt * (12 / n)

  const valueAfter = (periods: number) => {
    const growth = (1 + ratePerPeriod) ** periods
    const contributed =
      periodicContrib > 0 && ratePerPeriod > 0
        ? periodicContrib * ((growth - 1) / ratePerPeriod)
        : periodicContrib * periods
    return P * growth + contributed
  }

  const totalValue = valueAfter(n * t)
  const totalContrib = P + pmt * 12 * t

  const chartData: CompoundYear[] = []
  for (let year = 0; year <= t; year++) {
    chartData.push({
      year,
      value: Math.round(valueAfter(n * year)),
      contributions: Math.round(P + pmt * 12 * year),
    })
  }

  return { totalValue, totalContrib, totalInterest: totalValue - totalContrib, chartData }
}
