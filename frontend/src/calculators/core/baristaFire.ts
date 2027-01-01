// Barista FIRE: when savings plus part-time income cover the expenses.

import { type InputsOf, toNumber } from './types'

export const BARISTA_FIRE_DEFAULTS = {
  version: 1,
  annual_expenses: 48000,
  part_time_income: 20000,
  current_savings: 100000,
  expected_return: 6,
  withdrawal_rate: 4,
  current_age: 35,
  annual_contribution: 20000,
}

export type BaristaFireInputs = InputsOf<typeof BARISTA_FIRE_DEFAULTS>
export type BaristaFireResult = ReturnType<typeof calculate>

export function calculate(inputs: BaristaFireInputs) {
  const expenses = toNumber(inputs.annual_expenses)
  const partTimeIncome = toNumber(inputs.part_time_income)
  const savings = toNumber(inputs.current_savings)
  const returnRate = toNumber(inputs.expected_return) / 100
  const withdrawalRate = toNumber(inputs.withdrawal_rate) / 100 || 0.04
  const currentAge = toNumber(inputs.current_age) || 35
  const contribution = toNumber(inputs.annual_contribution)

  // Barista FIRE: portfolio only needs to cover expenses MINUS part-time income
  const portfolioCoverageNeeded = Math.max(0, expenses - partTimeIncome)
  const baristaFIRENumber = withdrawalRate > 0 ? portfolioCoverageNeeded / withdrawalRate : 0
  const fullFIRENumber = withdrawalRate > 0 ? expenses / withdrawalRate : 0
  const savingsRequired = Math.max(0, baristaFIRENumber - savings)

  // Years to Barista FIRE
  let yearsToBarista: number | null = 0
  let bal = savings
  while (bal < baristaFIRENumber && yearsToBarista < 100) {
    bal = bal * (1 + returnRate) + contribution
    yearsToBarista++
  }
  if (yearsToBarista >= 100) yearsToBarista = null

  const baristaAge = yearsToBarista != null ? currentAge + yearsToBarista : null

  // Chart
  const chartYears = yearsToBarista != null ? Math.min(yearsToBarista + 10, 50) : 40
  const chartData = []
  bal = savings
  for (let y = 0; y <= chartYears; y++) {
    chartData.push({
      year: currentAge + y,
      portfolio: Math.round(bal),
      baristaTarget: Math.round(baristaFIRENumber),
      fullTarget: Math.round(fullFIRENumber),
    })
    bal = bal * (1 + returnRate) + contribution
  }

  return {
    baristaFIRENumber,
    fullFIRENumber,
    portfolioCoverageNeeded,
    savingsRequired,
    yearsToBarista,
    baristaAge,
    chartData,
  }
}
