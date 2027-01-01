import { describe, expect, it } from 'vitest'
import { CASHFLOW_DEFAULTS, normalizeSlices, totals } from './cashflow'

describe('cash flow', () => {
  it('adds up income, expenses and what is left', () => {
    expect(totals(CASHFLOW_DEFAULTS)).toEqual({ income: 5000, expenses: 3500, surplus: 1500 })
  })

  it('reads an unusable amount as zero, so totals stay readable', () => {
    const slices = normalizeSlices({
      income_sources: [{ id: 'a', label: 'Salary', value: 'abc' }, null],
      expense_groups: [{ id: 'g', label: 'Home' }],
    })
    expect(slices.income_sources).toEqual([{ id: 'a', label: 'Salary', value: 0 }])
    expect(totals(slices)).toEqual({ income: 0, expenses: 0, surplus: 0 })
  })
})
