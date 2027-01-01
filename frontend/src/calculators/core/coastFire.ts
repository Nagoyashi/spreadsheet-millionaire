// Coast FIRE: when growth alone is enough and a person can stop saving.

import { type InputsOf, toNumber } from './types'

export const COAST_FIRE_DEFAULTS = {
  version: 1,
  current_savings: 50000,
  annual_contribution: 15000,
  expected_return: 7,
  withdrawal_rate: 4,
  annual_expenses: 40000,
  current_age: 30,
  retirement_age: 65,
}

export type CoastFireInputs = InputsOf<typeof COAST_FIRE_DEFAULTS>
export type CoastFireResult = ReturnType<typeof calculate>

export function calculate(inputs: CoastFireInputs) {
  const savings = toNumber(inputs.current_savings)
  const contribution = toNumber(inputs.annual_contribution)
  const returnRate = toNumber(inputs.expected_return) / 100
  const withdrawalRate = toNumber(inputs.withdrawal_rate) / 100 || 0.04
  const expenses = toNumber(inputs.annual_expenses)
  const currentAge = toNumber(inputs.current_age) || 30
  const retirementAge = toNumber(inputs.retirement_age) || 65

  const yearsToRetirement = Math.max(0, retirementAge - currentAge)
  const fireNumber = withdrawalRate > 0 ? expenses / withdrawalRate : 0

  // Coast FIRE number: amount needed NOW to hit FIRE number at retirement with no more contributions
  const coastNumber = fireNumber / Math.pow(1 + returnRate, yearsToRetirement)
  // The threshold RISES each year you wait: at year y you need
  // fireNumber / (1+r)^(yearsToRetirement - y) — fewer coasting years remain.
  const coastAt = (y: number) => fireNumber / Math.pow(1 + returnRate, yearsToRetirement - y)

  const hasCoasted = savings >= coastNumber
  const coastGap = Math.max(0, coastNumber - savings)

  // First year the contributing portfolio crosses that year's coast threshold.
  // null = never before retirement (contributions too small to outpace it).
  let yearsToCoast: number | null = null
  let bal = savings
  for (let y = 0; y <= yearsToRetirement; y++) {
    if (bal >= coastAt(y)) {
      yearsToCoast = y
      break
    }
    bal = bal * (1 + returnRate) + contribution
  }
  const coastAge = yearsToCoast !== null ? currentAge + yearsToCoast : null

  // Chart: portfolio with contributions until coast, then coasting to retirement
  const chartData = []
  bal = savings
  for (let y = 0; y <= yearsToRetirement; y++) {
    chartData.push({
      year: currentAge + y,
      withContributions: Math.round(bal),
      coastOnly: Math.round(savings * Math.pow(1 + returnRate, y)),
      target: Math.round(fireNumber),
      coastTarget: Math.round(coastAt(y)),
    })
    if (yearsToCoast === null || y < yearsToCoast) {
      bal = bal * (1 + returnRate) + contribution
    } else {
      bal = bal * (1 + returnRate)
    }
  }

  return { fireNumber, coastNumber, hasCoasted, coastGap, yearsToCoast, coastAge, chartData }
}
