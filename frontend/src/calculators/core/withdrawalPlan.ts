// How long savings last when money is taken out every year.

import { type InputsOf, toNumber } from './types'

export const WITHDRAWAL_PLAN_DEFAULTS = {
  version: 1,
  portfolio_value: 1000000,
  annual_withdrawal: 40000,
  expected_return: 5,
  inflation_rate: 2.5,
  years: 30,
}

export type WithdrawalPlanInputs = InputsOf<typeof WITHDRAWAL_PLAN_DEFAULTS>
export type WithdrawalPlanResult = ReturnType<typeof calculate>

export function calculate(inputs: WithdrawalPlanInputs) {
  const portfolio = toNumber(inputs.portfolio_value)
  const withdrawal = toNumber(inputs.annual_withdrawal)
  const returnRate = toNumber(inputs.expected_return) / 100 || 0
  const inflation = toNumber(inputs.inflation_rate) / 100 || 0
  const years = toNumber(inputs.years)

  const withdrawalRate = portfolio > 0 ? (withdrawal / portfolio) * 100 : 0
  const realReturnPct = (returnRate - inflation) * 100

  // Simulate past the horizon (up to 50y) so "how long does it last" can
  // exceed the user's own timeframe, but report the balance AT the horizon.
  const horizon = Math.max(years, 50)
  let balance = portfolio
  let depletionYear: number | null = null
  let balanceAtHorizon = 0
  const chartData = []

  for (let y = 0; y <= horizon; y++) {
    chartData.push({ year: y, balance: Math.max(0, Math.round(balance)) })
    if (y === Math.ceil(years)) balanceAtHorizon = Math.max(0, balance)
    if (balance <= 0 && depletionYear === null) {
      depletionYear = y
    }
    if (y >= years && depletionYear !== null) break
    const inflationAdjustedWithdrawal = withdrawal * Math.pow(1 + inflation, y)
    balance = balance * (1 + returnRate) - inflationAdjustedWithdrawal
  }

  const survivesHorizon = depletionYear === null || depletionYear > years

  return {
    withdrawalRate,
    realReturnPct,
    depletionYear,
    horizon,
    balanceAtHorizon,
    survivesHorizon,
    chartData,
  }
}
