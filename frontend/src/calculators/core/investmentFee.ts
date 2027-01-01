// What a higher fund fee costs over time.

import { type InputsOf, toNumber } from './types'

export const INVESTMENT_FEE_DEFAULTS = {
  version: 1,
  initial_investment: 10000,
  monthly_contribution: 500,
  annual_return: 7,
  years: 30,
  low_fee: 0.1,
  high_fee: 1.0,
}

export type InvestmentFeeInputs = InputsOf<typeof INVESTMENT_FEE_DEFAULTS>
export type InvestmentFeeResult = ReturnType<typeof calculate>

function calculateGrowth(principal: number, monthly: number, annualReturn: number, years: number) {
  const r = annualReturn / 100 / 12
  const n = years * 12
  const fvLump = principal * Math.pow(1 + r, n)
  const fvContrib = r > 0 ? monthly * ((Math.pow(1 + r, n) - 1) / r) : monthly * n
  return fvLump + fvContrib
}

export function calculate(inputs: InvestmentFeeInputs) {
  const principal = toNumber(inputs.initial_investment)
  const monthly = toNumber(inputs.monthly_contribution)
  const baseReturn = toNumber(inputs.annual_return)
  const years = toNumber(inputs.years)
  const lowFee = toNumber(inputs.low_fee)
  const highFee = toNumber(inputs.high_fee)

  const lowFeeValue = calculateGrowth(principal, monthly, baseReturn - lowFee, years)
  const highFeeValue = calculateGrowth(principal, monthly, baseReturn - highFee, years)
  const feeCost = lowFeeValue - highFeeValue
  const feePct = lowFeeValue > 0 ? (feeCost / lowFeeValue) * 100 : 0

  const chartData = []
  for (let y = 0; y <= years; y++) {
    chartData.push({
      year: y,
      lowFee: Math.round(calculateGrowth(principal, monthly, baseReturn - lowFee, y)),
      highFee: Math.round(calculateGrowth(principal, monthly, baseReturn - highFee, y)),
    })
  }

  return { lowFeeValue, highFeeValue, feeCost, feePct, chartData }
}
