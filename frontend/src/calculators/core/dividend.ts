// Dividend income, reinvested year after year.

import { type InputsOf, toNumber } from './types'

export const DIVIDEND_DEFAULTS = {
  version: 1,
  portfolio_value: 100000,
  dividend_yield: 3.5,
  dividend_growth: 5,
  annual_contribution: 12000,
  years: 20,
  tax_rate: 15,
}

export type DividendInputs = InputsOf<typeof DIVIDEND_DEFAULTS>
export type DividendResult = ReturnType<typeof calculate>

export function calculate(inputs: DividendInputs) {
  const portfolio = toNumber(inputs.portfolio_value)
  const yieldRate = toNumber(inputs.dividend_yield) / 100 || 0
  const growthRate = toNumber(inputs.dividend_growth) / 100 || 0
  const contribution = toNumber(inputs.annual_contribution)
  const years = toNumber(inputs.years)
  const taxRate = toNumber(inputs.tax_rate) / 100 || 0

  const annualDividend = portfolio * yieldRate
  const monthlyDividend = annualDividend / 12
  const afterTaxAnnual = annualDividend * (1 - taxRate)
  const afterTaxMonthly = afterTaxAnnual / 12

  // Project portfolio growth with reinvested dividends + contributions. The
  // effective yield compounds by `dividend_growth` each year (dividends grow
  // faster than the portfolio value) — so the input actually drives the result.
  const chartData = []
  let currentPortfolio = portfolio
  let currentYield = yieldRate
  for (let y = 0; y <= years; y++) {
    const yearDividend = currentPortfolio * currentYield
    chartData.push({
      year: y,
      portfolio: Math.round(currentPortfolio),
      annualIncome: Math.round(yearDividend * (1 - taxRate)),
    })
    currentPortfolio = currentPortfolio + yearDividend + contribution
    currentYield = currentYield * (1 + growthRate) // dividend growth compounds
  }

  const finalPortfolio = chartData[chartData.length - 1]?.portfolio || 0
  const finalAnnualIncome = chartData[chartData.length - 1]?.annualIncome || 0

  return {
    annualDividend,
    monthlyDividend,
    afterTaxAnnual,
    afterTaxMonthly,
    finalPortfolio,
    finalAnnualIncome,
    chartData,
  }
}
