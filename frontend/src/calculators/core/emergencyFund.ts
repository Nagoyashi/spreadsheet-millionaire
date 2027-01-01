// How long it takes to fill an emergency fund.

import { finiteOr } from '../../utils/format'
import { type InputsOf, toNumber } from './types'

export const EMERGENCY_FUND_DEFAULTS = {
  version: 1,
  monthly_expenses: 3500,
  target_months: 6,
  current_savings: 5000,
  monthly_contribution: 500,
  interest_rate: 4.5,
}

export type EmergencyFundInputs = InputsOf<typeof EMERGENCY_FUND_DEFAULTS>
export type EmergencyFundResult = ReturnType<typeof calculate>

export function calculate(inputs: EmergencyFundInputs) {
  const expenses = toNumber(inputs.monthly_expenses)
  const months = toNumber(inputs.target_months)
  const current = toNumber(inputs.current_savings)
  const contribution = toNumber(inputs.monthly_contribution)
  const rate = toNumber(inputs.interest_rate) / 100 / 12 || 0

  const targetAmount = expenses * months
  const gap = Math.max(0, targetAmount - current)
  const progressPct =
    targetAmount > 0 ? Math.min(100, finiteOr((current / targetAmount) * 100, 0)) : 0
  const alreadyFunded = current >= targetAmount

  // Months to reach target with contributions + interest. Capped at 600 months
  // (50 years) as a safety bound — if the loop hits the cap without reaching the
  // target, the goal is unreachable at this contribution (mirrors FIRE's null →
  // "100+" rather than showing the raw cap as if it were the answer). #33
  let monthsToGoal = 0
  let bal = current
  const balances = [current] // per month, starting today
  while (bal < targetAmount && monthsToGoal < 600) {
    bal = bal * (1 + rate) + contribution
    monthsToGoal++
    balances.push(bal)
  }
  const reached = bal >= targetAmount

  const interestEarned = alreadyFunded ? 0 : bal - current - contribution * monthsToGoal

  return {
    targetAmount,
    gap,
    progressPct,
    alreadyFunded,
    monthsToGoal,
    reached,
    interestEarned,
    balances,
  }
}
