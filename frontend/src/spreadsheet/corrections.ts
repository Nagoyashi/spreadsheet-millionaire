import type { Account, Category, CurrencyCode, Reading } from './types'

// What the person changed by hand, keyed by account name, so that opening next
// month's version of the file needs no second round of corrections.
export interface Corrections {
  accounts: Record<string, { category?: Category; included?: boolean }>
  currency?: CurrencyCode
}

export const NO_CORRECTIONS: Corrections = { accounts: {} }

export function correctAccount(
  corrections: Corrections,
  name: string,
  change: { category?: Category; included?: boolean }
): Corrections {
  const entries = new Map(Object.entries(corrections.accounts))
  entries.set(name, { ...entries.get(name), ...change })
  return { ...corrections, accounts: Object.fromEntries(entries) }
}

export function applyCorrections(reading: Reading, corrections: Corrections): Reading {
  const entries = new Map(Object.entries(corrections.accounts))
  return {
    ...reading,
    currency: corrections.currency ?? reading.currency,
    accounts: reading.accounts.map((account): Account => {
      const change = entries.get(account.name)
      return change
        ? { ...account, ...change, recognised: account.recognised || !!change.category }
        : account
    }),
  }
}
