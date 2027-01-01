import { describe, expect, it } from 'vitest'
import { calculate, DEBT_DEFAULTS, MAX_MONTHS, simulate } from './debtPayoff'

describe('debt payoff', () => {
  it('pays the default debts off and keeps one balance per month', () => {
    const result = calculate(DEBT_DEFAULTS)
    const avalanche = result?.avalanche
    expect(avalanche?.reached).toBe(true)
    expect(avalanche?.balances).toHaveLength((avalanche?.months ?? 0) + 1)
    expect(avalanche?.balances.at(-1)).toBe(0)
    expect(avalanche?.totalInterest).toBeLessThanOrEqual(result?.snowball.totalInterest ?? 0)
  })

  it('pays an interest-free debt in balance / payment months', () => {
    const debt = { id: 1, name: 'Loan', balance: 1000, rate: 0, minimum: 100 }
    expect(simulate([debt], 100, 'avalanche')).toMatchObject({ months: 5, totalInterest: 0 })
  })

  it('stops at the limit when payments do not cover the interest', () => {
    const debt = { id: 1, name: 'Card', balance: 10000, rate: 24, minimum: 50 }
    const payoff = simulate([debt], 0, 'avalanche')
    expect(payoff.reached).toBe(false)
    expect(payoff.months).toBe(MAX_MONTHS)
  })

  it('has no result without a debt', () => {
    expect(calculate({ debts: [], extra_payment: 100 })).toBeNull()
  })
})
