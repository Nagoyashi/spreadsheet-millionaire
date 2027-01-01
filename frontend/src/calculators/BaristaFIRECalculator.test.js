import { describe, it, expect } from 'vitest'
import { calculate } from './BaristaFIRECalculator'

describe('BaristaFIRECalculator', () => {
  it('a 0% return is calculated as 0%, not the default', () => {
    // Target (48k - 20k) / 4% = 700k; 600k to go at 20k per year, no growth.
    const r = calculate({
      annual_expenses: 48000,
      part_time_income: 20000,
      current_savings: 100000,
      expected_return: 0,
      withdrawal_rate: 4,
      current_age: 35,
      annual_contribution: 20000,
    })
    expect(r.yearsToBarista).toBe(30)
  })
})
