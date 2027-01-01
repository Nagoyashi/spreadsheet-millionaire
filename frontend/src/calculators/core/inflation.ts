// What inflation does to prices and to money.

import { type InputsOf, toNumber } from './types'

export const INFLATION_DEFAULTS = {
  version: 1,
  current_amount: 100000,
  inflation_rate: 2.5,
  years: 20,
  desired_future_amount: 200000,
}

export type InflationInputs = InputsOf<typeof INFLATION_DEFAULTS>
export type InflationResult = ReturnType<typeof calculate>

export function calculate(inputs: InflationInputs) {
  const amount = toNumber(inputs.current_amount)
  const inflationRate = toNumber(inputs.inflation_rate) / 100 || 0
  const years = toNumber(inputs.years)
  const futureDesired = toNumber(inputs.desired_future_amount)

  // What today's amount is worth in the future (purchasing power loss)
  const futureValue = amount * Math.pow(1 + inflationRate, years)
  // What you need today to have futureDesired in real terms
  const todayNeeded = futureDesired / Math.pow(1 + inflationRate, years)
  const purchaseLoss = futureValue - amount
  const realReturn = inflationRate * 100

  const chartData = []
  for (let y = 0; y <= years; y++) {
    const nominal = amount * Math.pow(1 + inflationRate, y)
    chartData.push({
      year: y,
      nominal: Math.round(nominal),
      real: Math.round(amount), // real value stays flat — that's the point
    })
  }

  return { futureValue, todayNeeded, purchaseLoss, realReturn, chartData }
}
