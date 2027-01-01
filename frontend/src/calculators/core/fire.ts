// Financial independence: when savings cover the yearly expenses.

import { type InputsOf, toNumber } from './types'

export const FIRE_DEFAULTS = {
  version: 1,
  annual_expenses: 40000,
  savings_rate: 50,
  current_savings: 0,
  annual_income: 80000,
  expected_return: 7,
  withdrawal_rate: 4,
}

export type FireInputs = InputsOf<typeof FIRE_DEFAULTS>
export type FireResult = ReturnType<typeof calculate>

export function calculate(inputs: FireInputs) {
  const annualExpenses = toNumber(inputs.annual_expenses)
  const savingsRate = toNumber(inputs.savings_rate) / 100 || 0
  const currentSavings = toNumber(inputs.current_savings)
  const annualIncome = toNumber(inputs.annual_income)
  const expectedReturn = toNumber(inputs.expected_return) / 100
  const withdrawalRate = toNumber(inputs.withdrawal_rate) / 100 || 0.04

  const fireNumber = withdrawalRate > 0 ? annualExpenses / withdrawalRate : 0
  const annualSavings = annualIncome * savingsRate

  // Simulate even with zero contributions — an existing portfolio can still
  // compound its way to the target. `null` = not reached within 100 years.
  let years: number | null = 0
  let balance = currentSavings
  if (fireNumber > 0 && balance < fireNumber) {
    while (balance < fireNumber && years < 100) {
      balance = balance * (1 + expectedReturn) + annualSavings
      years++
    }
    if (balance < fireNumber) years = null
  }

  const chartData = []
  const totalYears = years != null ? Math.min(years + 5, 50) : 40
  let bal = currentSavings
  let contribTotal = currentSavings
  for (let y = 0; y <= totalYears; y++) {
    chartData.push({
      year: y,
      portfolio: Math.round(bal),
      contributions: Math.round(contribTotal),
      target: Math.round(fireNumber),
    })
    bal = bal * (1 + expectedReturn) + annualSavings
    contribTotal += annualSavings
  }

  return {
    fireNumber,
    annualSavings,
    yearsToFire: years,
    retirementYear: years != null ? new Date().getFullYear() + Math.ceil(years) : null,
    chartData,
    fireYear: years,
  }
}
