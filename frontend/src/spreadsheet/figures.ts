import type { Account, Category, Reading, SkippedLine } from './types'
import { CATEGORIES } from './types'

export interface Figures {
  /** Net worth per date. */
  history: { date: string; netWorth: number }[]
  netWorth: number
  assets: number
  debts: number
  byCategory: { category: Category; total: number }[]
  /** Biggest movers since the previous date, positive when they add net worth. */
  changes: { id: number; name: string; change: number }[]
  /** The sheet's own total, when it agrees with ours. */
  confirmedBy?: SkippedLine
  /** The sheet's own net worth line, when it does not. */
  contradictedBy?: SkippedLine
}

/** Debts count against net worth whether the sheet writes them as 500 or -500. */
export function signedValue(account: Account, index: number): number {
  const value = account.values[index] ?? 0
  return account.category === 'debt' ? -Math.abs(value) : value
}

const agrees = (a: number, b: number) => Math.abs(a - b) <= Math.max(1, Math.abs(b) * 0.0005)

export function computeFigures({ dates, accounts, skipped }: Reading): Figures {
  const included = accounts.filter((a) => a.included)
  const sumAt = (index: number, of: Account[] = included) =>
    of.reduce((total, account) => total + signedValue(account, index), 0)
  const last = dates.length - 1
  const netWorth = sumAt(last)
  const inCategory = (c: Category) => included.filter((a) => a.category === c)
  const debts = Math.abs(sumAt(last, inCategory('debt')))

  const totals = skipped.filter((s) => s.isTotal && s.latest !== undefined)
  const matching = totals.filter((t) => agrees(netWorth, t.latest ?? 0))
  const confirmedBy = matching.find((t) => t.isNetWorth) ?? matching[0]

  return {
    history: dates.map((date, i) => ({ date, netWorth: sumAt(i) })),
    netWorth,
    assets: netWorth + debts,
    debts,
    byCategory: (Object.keys(CATEGORIES) as Category[])
      .map((category) => ({ category, total: sumAt(last, inCategory(category)) }))
      .filter((c) => Math.abs(c.total) >= 0.5),
    changes:
      last === 0
        ? []
        : included
            .map((a) => ({
              id: a.id,
              name: a.name,
              change: signedValue(a, last) - signedValue(a, last - 1),
            }))
            .filter((c) => Math.abs(c.change) >= 0.5)
            .sort((a, b) => Math.abs(b.change) - Math.abs(a.change)),
    confirmedBy,
    contradictedBy: confirmedBy ? undefined : totals.find((t) => t.isNetWorth),
  }
}
