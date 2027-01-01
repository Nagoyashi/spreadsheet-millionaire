// Monthly mortgage cost and the remaining loan per year.

import { type InputsOf, toNumber } from './types'

export const MORTGAGE_DEFAULTS = {
  version: 1,
  home_price: 400000,
  down_payment: 80000,
  annual_rate: 6.5,
  loan_term: 30,
  property_tax_rate: 1.2,
  insurance_monthly: 150,
}

export type MortgageInputs = InputsOf<typeof MORTGAGE_DEFAULTS>
export type MortgageResult = ReturnType<typeof calculate>

export function calculate(inputs: MortgageInputs) {
  const homePrice = toNumber(inputs.home_price)
  const downPayment = toNumber(inputs.down_payment)
  const annualRate = toNumber(inputs.annual_rate) / 100 || 0
  const termYears = toNumber(inputs.loan_term) || 30
  const taxRate = toNumber(inputs.property_tax_rate) / 100 || 0
  const insurance = toNumber(inputs.insurance_monthly)

  // A down payment above the price means no loan — never a negative one.
  const principal = Math.max(0, homePrice - downPayment)
  const monthlyRate = annualRate / 12
  const numPayments = termYears * 12
  const downPct = homePrice > 0 ? (downPayment / homePrice) * 100 : 0

  const monthlyMortgage =
    principal > 0 && monthlyRate > 0
      ? (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
        (Math.pow(1 + monthlyRate, numPayments) - 1)
      : principal / numPayments

  const monthlyTax = (homePrice * taxRate) / 12
  const totalMonthly = monthlyMortgage + monthlyTax + insurance
  const totalCost =
    totalMonthly * numPayments - monthlyTax * numPayments - insurance * numPayments + downPayment
  const totalInterest = monthlyMortgage * numPayments - principal

  // Build amortisation chart (yearly)
  const chartData = []
  let balance = principal
  for (let y = 1; y <= termYears; y++) {
    let yearInterest = 0
    let yearPrincipal = 0
    for (let m = 0; m < 12; m++) {
      const interestPayment = balance * monthlyRate
      const principalPayment = monthlyMortgage - interestPayment
      yearInterest += interestPayment
      yearPrincipal += principalPayment
      balance = Math.max(0, balance - principalPayment)
    }
    chartData.push({
      year: y,
      balance: Math.round(balance),
      principal: Math.round(yearPrincipal),
      interest: Math.round(yearInterest),
    })
  }

  return { monthlyMortgage, totalMonthly, totalInterest, totalCost, downPct, principal, chartData }
}
