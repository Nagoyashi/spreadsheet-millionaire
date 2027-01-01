// Debt payoff, as plain functions shared by the desktop and the phone layout.
import { type FieldValue, toNumber } from './types'

export type Strategy = 'avalanche' | 'snowball'

export interface Debt {
  id: number
  name: string
  balance: FieldValue
  rate: FieldValue
  minimum: FieldValue
}

export interface DebtInputs {
  extra_payment: FieldValue
  debts: Debt[]
}

export interface Payoff {
  months: number
  totalInterest: number
  /** False when the payments never clear the debt within MAX_MONTHS. */
  reached: boolean
  /** What is still owed in total, per month, starting today. */
  balances: number[]
}

export interface DebtResult {
  avalanche: Payoff
  snowball: Payoff
  totalDebt: number
  interestSaved: number
  monthsSaved: number
  chartData: { name: string; balance: number; rate: number }[]
}

export const DEBT_DEFAULTS = {
  version: 1,
  extra_payment: 200,
  debts: [
    { id: 1, name: 'Credit Card', balance: 5000, rate: 19.99, minimum: 100 },
    { id: 2, name: 'Car Loan', balance: 12000, rate: 6.5, minimum: 250 },
    { id: 3, name: 'Student Loan', balance: 20000, rate: 4.5, minimum: 200 },
  ] as Debt[],
}

export const MAX_MONTHS = 600

export const owedDebts = (debts: Debt[]) => debts.filter((d) => toNumber(d.balance) > 0)

/** avalanche: highest rate first. snowball: lowest balance first. */
export function simulate(debts: Debt[], extraPayment: FieldValue, strategy: Strategy): Payoff {
  let remaining = debts.map((d) => ({
    id: d.id,
    balance: toNumber(d.balance),
    rate: toNumber(d.rate),
    minimum: toNumber(d.minimum),
  }))
  const owed = () => remaining.reduce((sum, d) => sum + d.balance, 0)
  const monthlyBudget = remaining.reduce((sum, d) => sum + d.minimum, 0) + toNumber(extraPayment)

  const balances = [owed()]
  let months = 0
  let totalInterest = 0

  while (remaining.some((d) => d.balance > 0) && months < MAX_MONTHS) {
    // Priority is set again each month, before that month's payments.
    const order = remaining
      .filter((d) => d.balance > 0)
      .sort((a, b) => (strategy === 'avalanche' ? b.rate - a.rate : a.balance - b.balance))

    let budgetLeft = monthlyBudget

    // Pay minimums first
    remaining = remaining.map((d) => {
      if (d.balance <= 0) return d
      const interest = d.balance * (d.rate / 100 / 12)
      totalInterest += interest
      const payment = Math.min(d.minimum, d.balance + interest)
      budgetLeft -= payment
      return { ...d, balance: Math.max(0, d.balance + interest - payment) }
    })

    // Apply what is left to the priority debt, then the next one
    for (const { id } of order) {
      if (budgetLeft <= 0) break
      const debt = remaining.find((d) => d.id === id)
      if (!debt || debt.balance <= 0) continue
      const payment = Math.min(budgetLeft, debt.balance)
      debt.balance -= payment
      budgetLeft -= payment
    }

    months++
    balances.push(owed())
  }

  // If the loop hit the cap with debt still outstanding, the payments don't
  // cover the interest. The UI says so instead of showing the raw cap. #33
  return { months, totalInterest, reached: owed() <= 0, balances }
}

export function calculate(inputs: DebtInputs): DebtResult | null {
  const debts = owedDebts(inputs.debts)
  if (debts.length === 0) return null

  const avalanche = simulate(debts, inputs.extra_payment, 'avalanche')
  const snowball = simulate(debts, inputs.extra_payment, 'snowball')

  return {
    avalanche,
    snowball,
    totalDebt: debts.reduce((sum, d) => sum + toNumber(d.balance), 0),
    interestSaved: snowball.totalInterest - avalanche.totalInterest,
    monthsSaved: snowball.months - avalanche.months,
    chartData: debts.map((d) => ({
      name: d.name,
      balance: toNumber(d.balance),
      rate: toNumber(d.rate),
    })),
  }
}
