// Where the money comes from and where it goes (the Cash Flow Sankey).

import { migrate } from '../../utils/migrateCalcData'
import { toNumber } from './types'

export interface CashflowItem {
  id: string
  label: string
  value: number
}

export interface CashflowGroup {
  id: string
  label: string
  items: CashflowItem[]
}

export interface Cashflow {
  income_sources: CashflowItem[]
  expense_groups: CashflowGroup[]
}

// ─── Data shape (v2) ────────────────────────────────────────────────────────
//
// v1 was flat: { income_sources[], expense_categories[] }
// v2 is nested: { income_sources[], expense_groups[] } where each group has
// an items[] array. The diagram is now 4 columns:
//
//   income source → Budget (hub) → expense group → subcategory
//
// The v1→v2 migration (utils/migrateCalcData.js) wraps any old flat expense
// list into a single "Expenses" group, so saved records load without loss.

export const CASHFLOW_DEFAULTS = {
  version: 2,
  income_sources: [
    { id: 'salary', label: 'Salary', value: 4200 },
    { id: 'side', label: 'Side income', value: 800 },
  ],
  expense_groups: [
    {
      id: 'housing',
      label: 'Housing',
      items: [
        { id: 'rent', label: 'Rent', value: 1450 },
        { id: 'electricity', label: 'Electricity', value: 120 },
      ],
    },
    {
      id: 'daily',
      label: 'Daily living',
      items: [
        { id: 'groceries', label: 'Groceries', value: 520 },
        { id: 'transport', label: 'Transport', value: 210 },
      ],
    },
    {
      id: 'savings',
      label: 'Savings',
      items: [
        { id: 'investments', label: 'Investments', value: 900 },
        { id: 'emergency', label: 'Emergency fund', value: 300 },
      ],
    },
  ],
}

export const uid = () => Math.random().toString(36).slice(2, 8)

const sum = (items: CashflowItem[]) => items.reduce((total, item) => total + item.value, 0)

export const groupTotal = (group: CashflowGroup) => sum(group.items)

export function totals({ income_sources, expense_groups }: Cashflow) {
  const income = sum(income_sources)
  const expenses = expense_groups.reduce((total, group) => total + groupTotal(group), 0)
  return { income, expenses, surplus: income - expenses }
}

const CURRENT_VERSION = CASHFLOW_DEFAULTS.version

export function buildInitialSlices(initialData?: unknown): Cashflow {
  if (!initialData) {
    return {
      income_sources: CASHFLOW_DEFAULTS.income_sources,
      expense_groups: CASHFLOW_DEFAULTS.expense_groups,
    }
  }
  const migrated = migrate('sankey', initialData, CURRENT_VERSION)
  // Normalise the loaded record too — a corrupt saved blob (e.g. a group missing
  // its items array) must fall back to a safe shape, not crash the renderer (#24).
  return normalizeSlices(migrated)
}

// Normalise an untrusted state object (a decoded permalink or a loaded saved
// record) into the exact shape the renderer assumes: income_sources is an array
// of {id,label,value}, and EVERY expense group has an `items` array of the same.
// Malformed entries are dropped; a missing/non-array field falls back to the
// default. This is the guard that stops a crafted `?data=` or a corrupt saved
// record from reaching `g.items.reduce(...)` on undefined and white-screening
// the app (#24). Always returns a valid object — never throws.
function normalizeItem(value: unknown): CashflowItem | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Partial<Record<keyof CashflowItem, unknown>>
  const number = toNumber(String(item.value))
  return {
    id: String(item.id ?? uid()),
    label: String(item.label ?? ''),
    value: Number.isFinite(number) ? number : 0,
  }
}

export function normalizeSlices(obj: unknown): Cashflow {
  const src = (obj && typeof obj === 'object' ? obj : {}) as Record<string, unknown>
  return {
    income_sources: Array.isArray(src.income_sources)
      ? src.income_sources.map(normalizeItem).filter((item: CashflowItem | null) => item !== null)
      : CASHFLOW_DEFAULTS.income_sources,
    expense_groups: Array.isArray(src.expense_groups)
      ? src.expense_groups
          .filter((g) => g && typeof g === 'object')
          .map((g) => ({
            id: String(g.id ?? uid()),
            label: String(g.label ?? ''),
            items: Array.isArray(g.items)
              ? g.items.map(normalizeItem).filter((item: CashflowItem | null) => item !== null)
              : [],
          }))
      : CASHFLOW_DEFAULTS.expense_groups,
  }
}
