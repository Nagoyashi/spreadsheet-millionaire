// Shared shapes for reading net worth out of a person's own spreadsheet.
// Everything in src/spreadsheet/ is pure or browser-only: nothing here makes a
// network call, which is what lets the page promise that the file isn't uploaded.

export interface Cell {
  /** Text as shown. */
  text: string
  number?: number
  /** Calendar date, YYYY-MM-DD. */
  date?: string
  percent?: boolean
  currency?: CurrencyCode
  /** The cell's formula adds up a range on the same sheet. */
  isSum?: boolean
}

export type Row = (Cell | null)[]
export interface Sheet {
  name: string
  rows: Row[]
}

export const CURRENCIES = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF ' } as const
export type CurrencyCode = keyof typeof CURRENCIES

export const CATEGORIES = {
  cash: 'Cash',
  investments: 'Investments',
  pension: 'Pension',
  property: 'Property',
  other: 'Other',
  debt: 'Debts',
} as const
export type Category = keyof typeof CATEGORIES

export interface Account {
  id: number
  name: string
  category: Category
  /** False when nothing in the sheet hinted at the category. */
  recognised: boolean
  included: boolean
  /** One value per entry in Reading.dates. Gaps carry the previous value. */
  values: number[]
  /** The newest column is empty for this account, so an older value is used. */
  stale: boolean
}

/** A row or column left out so that nothing is counted twice. */
export interface SkippedLine {
  name: string
  isTotal: boolean
  isNetWorth: boolean
  latest?: number
}

export type Layout = 'dates-across' | 'dates-down' | 'records' | 'list'

export interface Reading {
  layout: Layout
  dates: string[]
  accounts: Account[]
  skipped: SkippedLine[]
  currency: CurrencyCode
}

/** Where things were found, for showing the sheet back with its parts marked. */
export interface Source {
  sheet: Sheet
  joinedSheets: string[]
  readableSheets: string[]
  dateCells: Set<string>
  accountLines: Map<number, number>
  skippedLines: Set<number>
  /** Whether accounts sit in rows or in columns. */
  accountsIn: 'rows' | 'columns'
}

export type Interpretation =
  | { ok: true; reading: Reading; source: Source }
  | { ok: false; problem: 'no-balances' | 'income-and-spending' }

/** An error whose message is written for the person who opened the file. */
export class SpreadsheetError extends Error {}
